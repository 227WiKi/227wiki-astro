// Isolated UI data; never imported by production routes or content collections.
import { radioProgramSchema, radioEpisodeSchema } from '../../src/lib/radio-schema';
import type { RadioMember } from '../../src/lib/radio';
export function radioFixture(members: RadioMember[]) {
  const available = members.slice(0, 8).map(({ id }) => ({ type: 'member' as const, ref: id }));
  const program = { id: 'qa-radio', data: radioProgramSchema.parse({
    titleJa: 'ラジオ番組の長い名称と画像配置を確認する開発専用サンプル', summary: '排版样板', startDate: '2019-01-01', status: 'hiatus',
    image: 'programs/keisanchu/poster.jpg', logo: 'programs/keisanchu/logo.svg',
    hosts: [{ label: '初期主持', people: available.slice(0,1), startDate: '2019-01-01', endDate: '2019-12-31' }, { label: '后期主持', people: available, startDate: '2020-01-01' }],
  }) };
  const entries = [
    { id: 'qa-first', number: 1, airDate: '2019-01-01', titleJa: '新春のご挨拶', titleZh: '新春问候', summary: '来信交流', media: [{ label: '音频', url: 'https://open.spotify.com/episode/fixture', kind: 'audio' as const, availability: 'unknown' as const }] },
    { id: 'qa-title-only', airDate: '2019-03-01', titleJa: '番号のない特別放送', media: [] },
    { id: 'qa-long', number: 2, airDate: '2019-02-01', titleJa: 'とても長いタイトルを二行に収めて表示しカードの高さを合わせる番組', media: [] },
    { id: 'qa-no-title', number: 3, airDate: '2020-01-01', media: [] },
    { id: 'qa-special', numberLabel: '新春SP', airDate: '2021-01-01', titleZh: '中文特别节目', media: [
      { label: '视频', url: 'https://www.youtube.com/watch?v=fixture', kind: 'video' as const, availability: 'unknown' as const },
      { label: '音频', url: 'https://podcasts.apple.com/podcast/fixture', kind: 'audio' as const, availability: 'unknown' as const },
      { label: '其他入口', url: 'https://example.com/fixture', kind: 'audio' as const, availability: 'unknown' as const },
    ] },
  ].map(({ id, ...data }) => ({ id, data: radioEpisodeSchema.parse({ program: program.id, ...data }) }));
  return { program, entries };
}
