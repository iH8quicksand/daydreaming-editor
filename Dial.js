class Dial {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.position = 0;
        this.target = 0;
    }

    moveTo(character) {
        const index = CHARACTERS.indexOf(character);
        const characterCount = CHARACTERS.length;

        // Find the closest copy of this character on the circular dial.
        const currentCharacter =
            ((this.position % characterCount) + characterCount)
            % characterCount;
        let distance = index - currentCharacter;

        if (distance > characterCount / 2) {
            distance -= characterCount;
        } else if (distance < -characterCount / 2) {
            distance += characterCount;
        }

        this.target = this.position + distance;
    }

    update() {
        this.position = lerp(this.position, this.target, 0.02)

        if (abs(this.target - this.position) < 0.001) {
            this.position = this.target;
        }
    }

    //don't know how this part works at all
    display() {
        const centerIndex = round(this.position);
        const visibleLetters = 3;
        const angleSpacing = PI / 5;
        const radius = 150;

        push();

        textAlign(CENTER, CENTER);
        textSize(64 * dialScale);

        for (
            let offset = -visibleLetters;
            offset <= visibleLetters;
            offset++
        ) {
            const letterPosition = centerIndex + offset;

            const letterIndex =
                ((letterPosition % CHARACTERS.length) + CHARACTERS.length)
                % CHARACTERS.length;

            const letter = CHARACTERS[letterIndex];

            // Can be fractional while the wheel is moving.
            const distanceFromCenter =
                letterPosition - this.position;

            const angle = distanceFromCenter * angleSpacing;

            // Ignore letters that have rotated around the back.
            if (abs(angle) >= HALF_PI) {
                continue;
            }

            const letterY = this.y + sin(angle) * radius;

            // 1 at the front, approaching 0 near the edges.
            const frontness = cos(angle);

            push();

            translate(this.x, letterY);

            // Compress letters vertically as they curve away.
            scale(1, frontness);

            // Dim letters as they move away from the viewer.
            fill(0, 50 + frontness * 205);

            text(letter, 0, 0);

            pop();
        }

        pop();
    }
}
