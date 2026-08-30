class WordLadder {
    constructor(wordLines) {
        this.words = new Set();

        for (const line of wordLines) {
            const word = line.trim().toUpperCase();

            if (/^[A-Z]+$/.test(word)) {
                this.words.add(word);
            }
        }
    }

    neighborsOf(word) {
        const neighbors = [];
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        for (let i = 0; i < word.length; i++) {
            for (const letter of alphabet) {
                if (letter === word[i]) continue;

                const candidate =
                    word.slice(0, i) + letter + word.slice(i + 1);

                if (this.words.has(candidate)) {
                    neighbors.push(candidate);
                }
            }
        }

        return neighbors;
    }
}
