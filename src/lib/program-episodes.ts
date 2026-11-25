export const episodeAnchor = (id: string) => `episode-${id}`;
export const normalizeEpisodeSearch = (text: string) =>
  text.normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/gu, " ").trim();

export interface ProgramEpisodeKey {
  id: string;
  search: string;
  date?: string;
  anchor?: string;
  aliases?: string[];
  filters: Record<string, string | readonly string[]>;
}

export interface EpisodeFilter {
  name: string;
  label: string;
  options: { value: string; label: string; group?: string }[];
  defaultValue?: string;
  control?: "select" | "segments";
}

export interface ProgramEpisodeState {
  query: string;
  filters: Record<string, string>;
}

export function episodeSearchText(values: readonly (string | number | undefined)[]) {
  return normalizeEpisodeSearch(values.filter((value) => value !== undefined).join(" "));
}

export function episodeYearFilter(years: Iterable<string>): EpisodeFilter {
  return { name: "year", label: "年份", control: "select", options: [
    { value: "all", label: "全部年份" },
    ...[...new Set(years)].sort().map((year) => ({ value: year, label: year })),
  ] };
}

export function defaultEpisodeState(filters: readonly EpisodeFilter[]): ProgramEpisodeState {
  return { query: "", filters: Object.fromEntries(filters.map(({ name, defaultValue }) => [name, defaultValue ?? "all"])) };
}

export function readEpisodeState(params: URLSearchParams, filters: readonly EpisodeFilter[]) {
  const state = defaultEpisodeState(filters);
  state.query = params.get("q") ?? "";
  for (const { name, options } of filters) {
    const value = params.get(name);
    if (value && options.some((option) => option.value === value)) state.filters[name] = value;
  }
  return state;
}

export function episodeStateQuery(state: ProgramEpisodeState, filters: readonly EpisodeFilter[]) {
  const params = new URLSearchParams();
  const addFilter = ({ name, defaultValue }: EpisodeFilter) => {
    const value = state.filters[name];
    if (value && value !== (defaultValue ?? "all")) params.set(name, value);
  };
  const primary = filters.find(({ name }) => ["season", "run", "year"].includes(name));
  if (primary) addFilter(primary);
  if (state.query) params.set("q", state.query);
  filters.filter((filter) => filter !== primary).forEach(addFilter);
  return params.size ? `?${params}` : "";
}

function matchesFilter(key: ProgramEpisodeKey, name: string, value: string) {
  const field = key.filters[name];
  return value === "all" || (typeof field === "string" ? field === value : field?.includes(value));
}

export function matchesProgramEpisode(key: ProgramEpisodeKey, state: ProgramEpisodeState) {
  // Match ISO date prefixes without treating a short episode number as a date fragment.
  return Object.entries(state.filters).every(([name, value]) => matchesFilter(key, name, value))
    && normalizeEpisodeSearch(state.query).split(" ").every((term) =>
      key.search.includes(term) || (/^\d{4}(?:-\d{0,2}){0,2}$/.test(term) && key.date?.startsWith(term)));
}

export function revealProgramEpisode(
  state: ProgramEpisodeState,
  hash: string,
  keys: readonly ProgramEpisodeKey[],
  filters: readonly EpisodeFilter[],
  groupFilter?: string,
) {
  let anchor: string;
  try { anchor = decodeURIComponent(hash.replace(/^#/, "")); } catch { return { state }; }
  const target = keys.find((key) => (key.anchor ?? episodeAnchor(key.id)) === anchor || key.aliases?.includes(anchor));
  if (!target) return { state };
  const next = { query: state.query, filters: { ...state.filters } };
  for (const { name, defaultValue } of filters) {
    const field = target.filters[name];
    if (name === groupFilter && typeof field === "string") next.filters[name] = field;
    else if (!matchesFilter(target, name, next.filters[name])) next.filters[name] = defaultValue ?? "all";
  }
  if (!matchesProgramEpisode(target, next)) next.query = "";
  return { state: next, target: target.id };
}
