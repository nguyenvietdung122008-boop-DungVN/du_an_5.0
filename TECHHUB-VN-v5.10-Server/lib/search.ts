export function normalizeSearch(value: string) {
    return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').trim();
}

const commonWords = new Set('toi ban minh em cho cua voi va ve la co mot nhung cac gi nao nhu the hay tim muon can duoc trong de nen'.split(' '));

export function rankSearch<T>(items: T[], query: string, describe: (item: T) => { title: string; body: string }) {
    const phrase = normalizeSearch(query);
    if (!phrase) return [];
    const words = phrase.match(/[\p{L}\p{N}]+/gu) ?? [];
    const unique = [...new Set(words.filter(word => !commonWords.has(word)))];
    if (phrase.includes('may tinh xach tay')) unique.push('laptop');
    if (phrase.includes('tri tue nhan tao')) unique.push('ai');
    const terms = unique.length ? unique : words;

    return items.map(item => {
        const description = describe(item);
        const title = normalizeSearch(description.title);
        const body = normalizeSearch(description.body);
        const titleWords = new Set(title.match(/[\p{L}\p{N}]+/gu) ?? []);
        const bodyWords = new Set(body.match(/[\p{L}\p{N}]+/gu) ?? []);
        let score = title.includes(phrase) ? 12 : body.includes(phrase) ? 6 : 0;
        for (const term of terms) {
            if (titleWords.has(term)) score += 4;
            else if (bodyWords.has(term)) score += 1;
            else if (term.length >= 3 && title.includes(term)) score += 2;
        }
        return { item, score };
    }).filter(result => result.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(result => result.item);
}
