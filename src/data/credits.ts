/**
 * The rows of the in-game credits screen: the same assets as CREDITS.md.
 * Names, authors and licences are proper names, shown as they are in every
 * language. Keep this list in step with CREDITS.md.
 */
export type CreditRow = {
    name: string;
    author: string;
    license: string;
};

export const CREDITS: CreditRow[] = [
    { name: 'Ninja Adventure Asset Pack (characters, tiles, items, music, sounds)', author: 'Pixel-Boy', license: 'CC0 1.0' },
    { name: 'Craftpix free Dungeon pack (cave and castle tiles)', author: 'Craftpix', license: 'Craftpix free license' },
    { name: 'Cairo font', author: 'The Cairo Project Authors', license: 'SIL Open Font License 1.1' },
    { name: 'Phaser 4', author: 'Phaser Studio', license: 'MIT' }
];
