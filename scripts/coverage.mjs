#!/usr/bin/env node
/*
 * Compares the theme's selectors with the CSS the installed Steam client ships.
 *
 *   node scripts/coverage.mjs                      dead selectors + coverage per surface
 *   node scripts/coverage.mjs --surface downloads  list the untouched rules of one surface
 *   node scripts/coverage.mjs --unlisted           components that no surface below claims
 *
 * --steam <dir>   Steam install, if it is not in the default place (or STEAM_DIR)
 * --table <file>  a table from Millennium's src/class_maps/, instead of the one
 *                 built into the installed Millennium. Checks dead selectors
 *                 only, unless Millennium is installed as well.
 *
 * Exits 1 if any selector matches nothing. src/webkit/ is not checked: its
 * classes come from live web pages, not from the client.
 *
 * Coverage is the share of Steam's color rules whose target the theme also
 * targets. It ranks work; it does not say that a surface looks right.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* Names that identify a surface's class modules. "A+B" needs both in one module. */
const SURFACES = {
	'Settings and properties shell': ['PagedSettingsDialog_PageListItem', 'SettingsDialogSubHeader', 'NotificationSectionHeader'],
	'Settings: account, friends and recording': ['FatButton', 'CurrentUserProfileBackground', 'RecordingModeOption'],
	'Game properties': ['AppProperties', 'LaunchOptionDialog', 'HotKeyField'],
	'Switches and sliders': ['ToggleRail', 'SliderControlPanelGroup'],
	'Pickers, older buttons and spinners': ['CenteredPill', 'GreenButton', 'LoadingWrapper', 'ErrorStyles'],
	'Context and dropdown menus': ['ContextMenuPopup', 'DialogDropDownMenu_Item', 'MenuWrapper'],
	'Main and account menus, titlebar': ['SuperNavMenu', 'RootMenuBar', 'AccountMenuPopup', 'TitleBarControls'],
	'Toasts and notification tray': ['StandardTemplateContainer', 'DesktopToastPopup', 'PatchNotesLink'],
	'Downloads': ['DownloadsPage', 'GraphAndStats', 'BottomBarContainer', 'BandwidthInputWrapper'],
	'Storage manager': ['ContentManagement', 'CreateShortcuts'],
	'Small dialogs': ['ActivateProductDialog', 'AddNonSteamGameDialog', 'BackupAppsDialog', 'ServerBrowserDialog', 'MoveAppsDialog', 'CloudConflictModalContent', 'SystemReportDialog', 'LicensesDialog', 'PlayersDialog', 'HardwareSurveyDialog', 'MultiSelectActionDialogContainer', 'ExplanationDialog'],
	'Library sidebar and search': ['ViewFiltersBar', 'AdvancedSearchPane', 'GameListHomeAndSearch', 'ShowingSearch', 'CloudOutOfDate', 'SectionHeaderContent', 'FilterBucket', 'DropTarget+CollectionName', 'MainPanel'],
	'Library home': ['LibraryHome', 'EventRowCarousel', 'LibraryHomeFriends', 'BasicHomeUpdates', 'LibraryHomeMajorUpdates', 'RecentlyCompletedCarousel', 'InCollection+FeaturedCapsule', 'AppPortraitHover', 'ShowcaseGrid', 'LibraryImageBackgroundGlow', 'RecentGames+RecentGame', 'HeaderPageControls', 'BoxCarousel'],
	'Collections': ['DynamicCollectionLabel', 'CollectionBar', 'CollectionSummary', 'NewCollection+CollectionLabel'],
	'Game page: play bar': ['PlayBar+StatusAndStats', 'PlayButtonContainer', 'HeaderFeatures'],
	'Game page: activity and panels': ['AppActivityDay', 'ActivityFeedContainer', 'ActivityCommentThreadMinimized', 'CommunityContentContainer', 'RightAchievementSection', 'BadgeSection', 'FriendsSectionSubHeading', 'ScreenshotsSection', 'DLCSection', 'LinksSection', 'WorkshopContainer', 'WriteReviewContainer', 'AppDetailsSection', 'MajorEventContainer', 'SpotlightDLC', 'GamePlaySummaryContainer', 'Rollup', 'AdditionalItem'],
	'Achievements': ['AchievementList', 'AchievementsTable', 'AchievementTooltip', 'RareAchievementIconGlowContainer', 'CompletionBackgroundContainer'],
	'News viewer': ['EventDetailsPageContainer', 'AppPartnerEventsPage', 'PartnerEventFont', 'TemplateMediaTitle'],
	/* RecentChatsList, PendingVoiceChats and IncomingInvites are left out: their
	 * markup is built for a controller, not for the friends windows. */
	'Friends and chat': ['statusAndName', 'ChatTabTransitionGroup', 'chatEntryControls', 'ChatMessageSteamStore', 'ChatNoticeCtn', 'mentionDialog', 'MessageReactions', 'EmoticonSelector', 'ItemList+Picker'],
	'Hover cards and tooltips': ['AppDetailsHover', 'TextToolTip', 'miniProfile', 'GameHoverCapsuleCtn', 'AvatarStatus+AvatarHolder'],
	'Recordings and screenshots': ['MediaBox', 'StickyHeader+TopListTitle', 'BackgroundRecordingListItem', 'PlaybackControls', 'GameRecordingPlayer', 'TimelineGrid', 'PhaseListContainer', 'ThumbnailContents', 'ShareSheet'],
	'Soundtrack player': ['SoundtrackPanel', 'MusicPlayerDialog'],
	'In-game overlay': ['PreviewPinnedView', 'BrowserTabs', 'OverlayClock', 'OverlayGuides', 'NotesPagedSettings', 'BackgroundScreenshot'],
	'Controller configurator': ['ControllerConfiguratorBackgroundContainer', 'ControllerInputDisplay', 'ConfigurationButton', 'GroupedActivators', 'BindingCells', 'NintendoSwitchLayoutToggle'],
	'Sign-in': ['QRCodeContainer', 'ConfirmCredntialsNag', 'LoginBackground', 'CachedUsers', 'LoginQR', 'LoginStaticBackground'],
};

/* Surfaces that Steam mostly styles through plain names, which are in no class
 * module. Only classes that no module owns are matched against these. */
const PLAIN = {
	'Friends and chat': /chat|friend|voice|msg|invite|mention|emoticon|persona|clan|speaker|BBCode|OpenGraph|groupName|socialListTab|activeTab|TabSearch|contextMenuGame|statMembers|SteamPlayerGroup|changeLog|suggestOption|timeDivision|InlineVolume/i,
};

/* Rules for Big Picture and VR, which the theme leaves alone. The parser also
 * drops Steam's high contrast rules. */
const OTHER_UI = /GamepadMode|SteamDeck|QuickAccess(?!Friend|Chat|Clan)|BasicUI|gamepadui|VRDashboard/i;
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|(?<![\w-])(?:white|black)(?![\w-])/i;
const CLASS = /\.(-?[A-Za-z_][\w-]*)/g;

function option(name) {
	const i = process.argv.indexOf(`--${name}`);
	return i === -1 ? undefined : process.argv[i + 1];
}

function fail(message) {
	console.error(`error: ${message}`);
	process.exit(2);
}

const classesIn = (selector) => [...selector.matchAll(CLASS)].map((m) => m[1]);

/* Splits on a separator, ignoring any inside brackets. */
function splitTop(text, separator) {
	const parts = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < text.length; i++) {
		if (text[i] === '(' || text[i] === '[') depth++;
		else if (text[i] === ')' || text[i] === ']') depth--;
		else if (depth === 0 && separator.test(text[i])) {
			parts.push(text.slice(start, i));
			start = i + 1;
		}
	}
	parts.push(text.slice(start));
	return parts.map((p) => p.trim()).filter(Boolean);
}

/* Full selector of a nested rule: every parent paired with every child. */
function nest(parent, child) {
	const pairs = splitTop(parent, /,/).flatMap((p) => splitTop(child, /,/).map((c) => (c.includes('&') ? c.replaceAll('&', p) : `${p} ${c}`)));
	return pairs.join(',');
}

/* Flat list of style rules. Steam nests @media and selectors inside rules, so a
 * block's declarations are credited to the full selector around them. Comments
 * are blanked rather than removed, so the offsets still give correct lines. */
function parseRules(css) {
	const text = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
	const rules = [];
	const open = [];
	let start = 0;
	let quote = null;

	const flush = (body) => {
		const at = open.findLast((o) => !o.prelude.startsWith('@'));
		const skip = open.some((o) => /^@(-webkit-)?keyframes|^@font-face|prefers-contrast/.test(o.prelude));
		if (at && body.trim() && !skip) rules.push({ selector: at.selector, at: at.at, body: body.trim() });
	};

	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quote) {
			if (c === '\\') i++;
			else if (c === quote) quote = null;
		} else if (c === '"' || c === "'") {
			quote = c;
		} else if (c === '{') {
			const before = text.slice(start, i);
			const cut = before.lastIndexOf(';') + 1;
			flush(before.slice(0, cut));
			const raw = before.slice(cut);
			const prelude = raw.trim();
			const parent = open.findLast((o) => !o.prelude.startsWith('@'))?.selector;
			const selector = parent && !prelude.startsWith('@') ? nest(parent, prelude) : prelude;
			open.push({ prelude, selector, at: start + cut + raw.search(/\S/) });
			start = i + 1;
		} else if (c === '}') {
			flush(text.slice(start, i));
			open.pop();
			start = i + 1;
		}
	}
	return { rules, lineAt: (offset) => text.slice(0, offset).split('\n').length };
}

function findSteam() {
	const chosen = option('steam') ?? process.env.STEAM_DIR;
	const candidates = chosen ? [chosen] : [
		'C:/Program Files (x86)/Steam',
		join(homedir(), '.steam/steam'),
		join(homedir(), '.local/share/Steam'),
	];
	return candidates.find((dir) => existsSync(join(dir, 'steamui/css')))
		?? fail(`no Steam client in ${candidates.join(' or ')}, pass --steam <dir>`);
}

/* Millennium embeds its class table as plain JSON, and the readable names of
 * each class module as a JS array, so both can be read from the binary. */
function loadMillennium(steam) {
	const binary = [
		process.env.MILLENNIUM_RUNTIME_PATH_X64,
		join(steam, 'millennium/lib/millennium.dll'),
		'/usr/lib/millennium/libmillennium_x64.so',
	].find((p) => p && existsSync(p));
	const text = binary ? readFileSync(binary).toString('latin1') : '';

	let table;
	if (option('table')) {
		table = JSON.parse(readFileSync(option('table'), 'utf8'));
	} else {
		const start = text.search(/\{\s*"build":\s*\d+,\s*"map":/);
		if (start === -1) fail(`${binary ? `no class table in ${binary}` : 'Millennium not found'} (3.7 or newer is needed), pass --table <file>`);
		table = JSON.parse(text.slice(start, text.indexOf('\0', start)));
	}

	const modules = [...text.matchAll(/\{n:"([^"]+)",v:\{([^{}]*)\}\}/g)].map((m) => ({
		names: new Set(m[1].split(',')),
		classes: [...m[2].matchAll(/:"([^"]*)"/g)].flatMap((v) => v[1].split(' ')),
	}));
	return { map: table.map, multi: table.multi ?? {}, names: table.names ?? {}, build: table.build, modules };
}

const steam = findSteam();
const { map, multi, names, build, modules } = loadMillennium(steam);

const cssDir = join(steam, 'steamui/css');
const steamRules = [];
const live = new Set();
for (const file of readdirSync(cssDir).filter((f) => f.endsWith('.css'))) {
	for (const rule of parseRules(readFileSync(join(cssDir, file), 'utf8')).rules) {
		steamRules.push(rule);
		for (const c of classesIn(rule.selector)) live.add(c);
	}
}

/* Some classes only exist in the markup, so a miss in the CSS is checked
 * against the scripts before it is called dead. */
let scripts;
function inScripts(name) {
	scripts ??= readdirSync(join(steam, 'steamui'))
		.filter((f) => f.endsWith('.js'))
		.map((f) => readFileSync(join(steam, 'steamui', f), 'latin1'));
	const quoted = new RegExp(`[\`"' ]${name}[\`"' ]`);
	return scripts.some((s) => s.includes(name) && quoted.test(s));
}

/* The classes a theme class stands for once Millennium has rewritten it. */
function resolve(name) {
	const targets = map[name] ? [map[name]] : (multi[name] ?? names[name] ?? []);
	return [name, ...targets].filter((c) => live.has(c));
}

const deadCache = new Map();
function isDead(name) {
	if (!deadCache.has(name)) {
		deadCache.set(name, resolve(name).length === 0 && !inScripts(name));
	}
	return deadCache.get(name);
}

/* First class that stops a selector from matching. Inside :is() or :where()
 * one live alternative is enough, and :not() can never cause a miss. */
function deadClass(selector) {
	let dead;
	const rest = selector.replace(/:(is|where|not)\(([^()]*)\)/g, (_, kind, inner) => {
		if (kind !== 'not') {
			const misses = splitTop(inner, /,/).map(deadClass);
			if (misses.every(Boolean)) dead ??= misses[0];
		}
		return '';
	});
	return dead ?? classesIn(rest).find(isDead);
}

const themed = new Set();
const dead = [];
for (const dir of ['core', 'client', 'tweaks']) {
	for (const file of readdirSync(join(ROOT, 'src', dir)).filter((f) => f.endsWith('.css'))) {
		const path = join(ROOT, 'src', dir, file);
		const { rules, lineAt } = parseRules(readFileSync(path, 'utf8'));
		for (const rule of rules) {
			for (const selector of splitTop(rule.selector, /,/)) {
				const miss = deadClass(selector);
				if (miss) {
					dead.push(`${relative(ROOT, path).replaceAll('\\', '/')}:${lineAt(rule.at)}  .${miss}`);
					continue;
				}
				/* Optional extras must match something, but don't count as coverage. */
				if (dir === 'tweaks') continue;
				const target = splitTop(selector, /[\s>+~]/).at(-1).replace(/:not\([^()]*\)/g, '');
				/* The first class names the element, the rest are usually states. */
				const own = target.startsWith(':is(') ? classesIn(target) : classesIn(target).slice(0, 1);
				for (const c of own) for (const t of resolve(c)) themed.add(t);
			}
		}
	}
}

const nameOf = new Map();
for (const [name, classes] of Object.entries(names)) for (const c of classes) if (!nameOf.has(c)) nameOf.set(c, name);
const readable = (selector) => selector.replace(CLASS, (all, c) => (nameOf.has(c) ? `${all}<${nameOf.get(c)}>` : all));

const surfaceOf = new Map();
for (const [surface, anchors] of Object.entries(SURFACES)) {
	for (const anchor of anchors) {
		const wanted = anchor.split('+');
		const found = modules.filter((m) => wanted.every((n) => m.names.has(n)));
		if (modules.length && !found.length) console.error(`warning: "${anchor}" (${surface}) is in no class module`);
		for (const m of found) for (const c of m.classes) if (!surfaceOf.has(c)) surfaceOf.set(c, surface);
	}
}

/* Components that no surface claims, so a gap in the list above is visible. */
const moduleOf = new Map();
for (const m of modules) for (const c of m.classes) if (!moduleOf.has(c)) moduleOf.set(c, m);
const unlisted = new Map();

const totals = new Map(Object.keys(SURFACES).map((s) => [s, { all: 0, hit: 0, open: [] }]));
const seen = new Set();
for (const { selector, body } of steamRules) {
	if (OTHER_UI.test(selector) || !COLOR.test(body) || seen.has(selector + body)) continue;
	seen.add(selector + body);
	const owner = classesIn(selector).map((c) => moduleOf.get(c)).find(Boolean);
	const surface = classesIn(selector).map((c) => surfaceOf.get(c)).find(Boolean)
		?? (owner ? undefined : Object.keys(PLAIN).find((s) => classesIn(selector).some((c) => PLAIN[s].test(c))));
	if (!surface) {
		if (owner) unlisted.set(owner, (unlisted.get(owner) ?? 0) + 1);
		continue;
	}
	const total = totals.get(surface);
	total.all++;
	const hit = splitTop(selector, /,/).some((s) => classesIn(splitTop(s, /[\s>+~]/).at(-1) ?? '').some((c) => themed.has(c)));
	if (hit) total.hit++;
	else total.open.push(`${readable(selector)} { ${body} }`);
}

const filter = option('surface')?.toLowerCase();
if (!modules.length) {
	console.log('Coverage per surface needs an installed Millennium, so only dead selectors were checked.');
} else if (process.argv.includes('--unlisted')) {
	for (const [m, count] of [...unlisted].sort((a, b) => b[1] - a[1])) {
		console.log(`${String(count).padStart(4)}  ${[...m.names].slice(0, 6).join(', ')}`);
	}
} else if (filter) {
	const matches = [...totals].filter(([s]) => s.toLowerCase().includes(filter));
	if (!matches.length) fail(`no surface matches "${filter}". Known: ${Object.keys(SURFACES).join(', ')}`);
	for (const [surface, { open }] of matches) console.log(`${surface}: ${open.length} untouched\n${open.map((r) => `  ${r}`).join('\n')}\n`);
} else {
	console.log(`Millennium class table: build ${build}\n`);
	for (const [surface, { all, hit }] of [...totals].sort((a, b) => a[1].hit / a[1].all - b[1].hit / b[1].all)) {
		console.log(`${`${Math.round((100 * hit) / all)}%`.padStart(4)}  ${`${hit}/${all}`.padEnd(8)} ${surface}`);
	}
	const rules = [...unlisted.values()].reduce((a, b) => a + b, 0);
	console.log(`\n${rules} color rules in ${unlisted.size} components belong to no surface yet (--unlisted lists them).`);
}

console.log(dead.length ? `\nDead selectors (${dead.length}):\n${dead.map((d) => `  ${d}`).join('\n')}` : '\nNo dead selectors.');
process.exitCode = dead.length ? 1 : 0;
