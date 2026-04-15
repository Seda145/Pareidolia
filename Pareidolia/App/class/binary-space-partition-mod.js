/*****
** Mod which partitions an area into smaller areas recursively.
** Commonly used in game level generation.
*****/
class BinarySpacePartitionMod extends Mod {
    reset(inX, inY, inSizeX, inSizeY) {
        this.removeMod(this.partitionA);
        this.removeMod(this.partitionB);
        this.x = inX;
        this.y = inY;
        this.sizeX = inSizeX;
        this.sizeY = inSizeY;
    }

    shouldSplitH() {
        return (
            // If the width is 25% larger than height, we split vertically.
            this.sizeX * 0.75 >= this.sizeY ? false
            // If the height is 25% larger than the width, we split horizontally.
            : this.sizeY * 0.75 >= this.sizeX ? true
            // Otherwise we split randomly.
            : Math.random() < 0.5
        );
    }

    split(inMinPartitionSize) {
        this.removeMod(this.partitionA);
        this.removeMod(this.partitionB);

        if (inMinPartitionSize < 1) {
            return false;
        }

        const bSplitH = this.shouldSplitH();

        const maxSize = (bSplitH ? this.sizeY : this.sizeX) - inMinPartitionSize;
        if (maxSize < inMinPartitionSize) {
            return false;
        }

        // Determine where we're going to split.
        // Get random in range between min and max.
        const splitSize = Math.floor(Math.random() * (maxSize - inMinPartitionSize)) + inMinPartitionSize;

        this.addModProp(BinarySpacePartitionMod, 'partitionA');
        this.addModProp(BinarySpacePartitionMod, 'partitionB');
        if (bSplitH) {
            this.partitionA.reset(this.getPosition().x, this.getPosition().y, this.sizeX, splitSize);
            this.partitionB.reset(this.getPosition().x, this.getPosition().y + splitSize, this.sizeX, this.sizeY - splitSize);
        }
        else {
            this.partitionA.reset(this.getPosition().x, this.getPosition().y, splitSize, this.sizeY);
            this.partitionB.reset(this.getPosition().x + splitSize, this.getPosition().y, this.sizeX - splitSize, this.sizeY);
        }

        return true;
    }

    splitRecursive(inMinPartitionSize) {
        if (this.split(inMinPartitionSize)) {
            this.partitionA.splitRecursive(inMinPartitionSize);
            this.partitionB.splitRecursive(inMinPartitionSize);
        }
    }

    splitExactA(inSize) {
        this.removeMod(this.partitionA);
        this.removeMod(this.partitionB);

        if (inSize < 1) {
            return false;
        }

        const bSplitH = this.shouldSplitH();
        if (bSplitH) {
            if (inSize >= this.sizeY) {
                return false;
            }
        }
        else {
            if (inSize >= this.sizeX) {
                return false;
            }
        }

        this.addModProp(BinarySpacePartitionMod, 'partitionA');
        this.addModProp(BinarySpacePartitionMod, 'partitionB');
        if (bSplitH) {
            this.partitionA.reset(this.getPosition().x, this.getPosition().y, this.sizeX, inSize);
            this.partitionB.reset(this.getPosition().x, this.getPosition().y + inSize, this.sizeX, this.sizeY - inSize);
        }
        else {
            this.partitionA.reset(this.getPosition().x, this.getPosition().y, inSize, this.sizeY);
            this.partitionB.reset(this.getPosition().x + inSize, this.getPosition().y, this.sizeX - inSize, this.sizeY);
        }

        return true;
    }

    splitExactARecursive() {
        if (this.splitExactA(inSize)) {
            this.partitionA.splitExactARecursive(inSize);
            this.partitionB.splitExactARecursive(inSize);
        }
    }

    hasSplit() {
        return this.getPartitionA() != null || this.getPartitionB() != null;
    }

    getPartitionA() {
        return this.partitionA;
    }

    getPartitionB() {
        return this.partitionB;
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    setPosition(inX, inY) {
        this.x = inX;
        this.y = inY;
    }

    getRooms() {
        let outRooms = [];
        if (this.hasSplit()) {
            if (this.getPartitionA() != null) {
                outRooms = outRooms.concat(this.getPartitionA().getRooms());
            }
            if (this.getPartitionB() != null) {
                outRooms = outRooms.concat(this.getPartitionB().getRooms());
            }
        }
        else {
            outRooms.push(this);
        }
        return outRooms;
    }
}