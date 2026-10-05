import { mkdir, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run explicitly with npm run refresh-team. Builds use the saved roster.
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsDirectory = path.join(projectRoot, 'assets');
const avatarDirectory = path.join(assetsDirectory, 'team');
const rosterPath = path.join(assetsDirectory, 'team.json');
const groupId = 17078700;
const rolesURL = `https://groups.roblox.com/v1/groups/${groupId}/roles`;
const groupURL = `https://www.roblox.com/communities/${groupId}/Oakwood-Theme-Park-Online`;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const roleLabel = name => name.replace(/^.*?\|\s*/, '').trim();
const directorPriority = role => roleLabel(role.name).toLowerCase() === 'director' ? 0 : 1;
const compareRoles = (a, b) => b.rank - a.rank || directorPriority(a) - directorPriority(b) || a.name.localeCompare(b.name);

async function getResponse(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json, image/png' },
        signal: AbortSignal.timeout(30000)
      });
      if (response.ok) return response;
      if ((response.status === 429 || response.status >= 500) && attempt < 2) {
        const retryAfter = Number(response.headers.get('retry-after'));
        await pause(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 10000) : (attempt + 1) * 1000);
        continue;
      }
      throw new Error(`Official Roblox request failed (${response.status}): ${url}`);
    } catch (error) {
      if (attempt === 2 || error.message.startsWith('Official Roblox request failed')) throw error;
      await pause((attempt + 1) * 1000);
    }
  }
}

async function getJSON(url) {
  return (await getResponse(url)).json();
}

async function main() {
  const rolesResult = await getJSON(rolesURL);
  if (!Array.isArray(rolesResult.roles)) throw new Error('Roblox returned no role list.');
  const managementRoles = rolesResult.roles.filter(role => roleLabel(role.name).toLowerCase() === 'management');
  if (managementRoles.length !== 1) throw new Error('A unique Management role is required to determine the roster threshold.');
  const minimumRole = managementRoles[0];
  const qualifyingRoles = rolesResult.roles.filter(role => role.rank >= minimumRole.rank).sort(compareRoles);
  const membersById = new Map();
  const roleSources = [];

  for (const role of qualifyingRoles) {
    let cursor;
    const seenCursors = new Set();
    const pages = [];
    const roleMemberIds = new Set();
    do {
      const roleURL = new URL(`https://groups.roblox.com/v1/groups/${groupId}/roles/${role.id}/users`);
      roleURL.searchParams.set('limit', '100');
      roleURL.searchParams.set('sortOrder', 'Asc');
      if (cursor) roleURL.searchParams.set('cursor', cursor);
      const roleResult = await getJSON(roleURL.href);
      if (!Array.isArray(roleResult.data)) throw new Error(`No member data for ${role.name}.`);
      pages.push(roleURL.href);
      for (const user of roleResult.data) {
        if (!Number.isSafeInteger(user.userId) || typeof user.username !== 'string' || !user.username) {
          throw new Error(`Invalid user record in ${role.name}.`);
        }
        roleMemberIds.add(user.userId);
        // Roles are fetched in descending rank order, with Director first for ties.
        if (!membersById.has(user.userId)) {
          membersById.set(user.userId, {
            id: user.userId,
            username: user.username,
            displayName: user.displayName || user.username,
            role: role.name,
            rank: role.rank,
            avatarURL: null,
            avatarSrc: `assets/team/${user.userId}.png`
          });
        }
      }
      cursor = roleResult.nextPageCursor;
      if (cursor && seenCursors.has(cursor)) throw new Error(`Repeated pagination cursor for ${role.name}.`);
      if (cursor) seenCursors.add(cursor);
    } while (cursor);
    if (roleMemberIds.size !== role.memberCount) {
      throw new Error(`Roster count changed or was incomplete for ${role.name}: expected ${role.memberCount}, fetched ${roleMemberIds.size}. Run the refresh again.`);
    }
    roleSources.push({
      id: role.id, name: role.name, rank: role.rank,
      expectedCount: role.memberCount, fetchedCount: roleMemberIds.size,
      pages, paginationComplete: true, userIds: [...roleMemberIds]
    });
  }

  const members = [...membersById.values()].sort((a, b) => b.rank - a.rank || a.username.localeCompare(b.username));
  if (!members.length) throw new Error('No Management+ members were returned; the saved roster has been preserved.');
  const avatarURLs = [];
  for (let offset = 0; offset < members.length; offset += 100) {
    const batch = members.slice(offset, offset + 100);
    const avatarURL = new URL('https://thumbnails.roblox.com/v1/users/avatar');
    avatarURL.searchParams.set('userIds', batch.map(member => member.id).join(','));
    avatarURL.searchParams.set('size', '420x420');
    avatarURL.searchParams.set('format', 'Png');
    avatarURL.searchParams.set('isCircular', 'false');
    avatarURLs.push(avatarURL.href);
    let thumbnails;
    for (let attempt = 0; attempt < 3; attempt++) {
      const result = await getJSON(avatarURL.href);
      if (!Array.isArray(result.data)) throw new Error('Roblox returned no avatar thumbnails.');
      thumbnails = new Map(result.data.map(item => [item.targetId, item]));
      if (batch.every(member => thumbnails.get(member.id)?.state === 'Completed')) break;
      if (attempt < 2) await pause(1500);
    }
    for (const member of batch) {
      const thumbnail = thumbnails.get(member.id);
      if (thumbnail?.state !== 'Completed' || !thumbnail.imageUrl) throw new Error(`Current avatar unavailable for ${member.username}.`);
      const hostname = new URL(thumbnail.imageUrl).hostname;
      if (hostname !== 'rbxcdn.com' && !hostname.endsWith('.rbxcdn.com')) throw new Error('Avatar source was outside the official Roblox CDN.');
      member.avatarURL = thumbnail.imageUrl;
    }
  }

  await mkdir(avatarDirectory, { recursive: true });
  // Limit simultaneous CDN downloads while keeping their original PNG bytes.
  let nextMember = 0;
  await Promise.all(Array.from({ length: Math.min(4, members.length) }, async () => {
    while (nextMember < members.length) {
      const member = members[nextMember++];
      const bytes = Buffer.from(await (await getResponse(member.avatarURL)).arrayBuffer());
      const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
      if (!bytes.subarray(0, 8).equals(signature)) throw new Error(`Avatar was not a PNG for ${member.username}.`);
      await writeFile(path.join(avatarDirectory, `${member.id}.png`), bytes);
    }
  }));

  const team = {
    generatedAt: new Date().toISOString(),
    minimumRole: { id: minimumRole.id, name: minimumRole.name, rank: minimumRole.rank },
    sources: {
      groupURL, rolesURL, roleMembers: roleSources,
      avatarURL: avatarURLs.length === 1 ? avatarURLs[0] : avatarURLs,
      avatarType: 'Full avatar PNG, 420×420, original official Roblox CDN image',
      roleMembershipCount: roleSources.reduce((total, role) => total + role.fetchedCount, 0),
      distinctMemberCount: members.length
    },
    members
  };
  const temporaryPath = `${rosterPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(team, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, rosterPath);
  console.log(`Saved ${members.length} Management+ members and current full avatars to assets/team.json.`);
  console.log(`All ${qualifyingRoles.length} qualifying roles were paginated completely; minimum rank ${minimumRole.rank}.`);
}

main().catch(error => {
  console.error(`Team refresh failed: ${error.message}`);
  process.exitCode = 1;
});
