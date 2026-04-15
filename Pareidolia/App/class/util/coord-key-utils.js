class CoordKeyUtils {
    static getMin() {
        // Coord key value min == 0 (integer, inclusive), or the key corrupts.
        return 0;
    }

    static getMax() {
        // Coord key value max == 65535 (integer, inclusive), or the key corrupts.
        return 65535;
    }

    static clampMin(inValue) {
        return Math.max(CoordKeyUtils.getMin(), inValue);
    }

    static clampMax(inValue) {
        return Math.min(CoordKeyUtils.getMax(), inValue);
    }
    
    static clamp(inValue) {
        return Math.max(CoordKeyUtils.getMin(), Math.min(CoordKeyUtils.getMax(), inValue));
    }

    static clampCoordObj(inCoordObj) {
        inCoordObj.x = CoordKeyUtils.clamp(inCoordObj.x);
        inCoordObj.y = CoordKeyUtils.clamp(inCoordObj.y);
    }

    static canMakeKey(inX, inY) {
        return inX >= CoordKeyUtils.getMin() && inX <= CoordKeyUtils.getMax() && inY >= CoordKeyUtils.getMin() && inY <= CoordKeyUtils.getMax();
    }

    static makeKey(inX, inY) {
        if (!CoordKeyUtils.canMakeKey(inX, inY)) {
            console.error(`CoordKeyUtilskey corrupted by input. Request: x: ${inX}, y: ${inY}.`);
        }
        return ((inX << 16) | inY) >>> 0;
    }

    static readKey(inKey) {
        return { x: inKey >>> 16, y: inKey & 0xFFFF};
    }

    static getAbsPerKeyUnit() {
        // Amount of absolute space per coord unit.
        // Used for pixel rendering (example: 1 coord space can be a 64px textured square etc.)
        return 128;
    }

    static getKeyUnitAsAbs(inUnit) {
        return inUnit * CoordKeyUtils.getAbsPerKeyUnit();
    }

    static isAbsUnitWithinKeySpace(inAbs) {
        const key = Math.floor(inAbs / CoordKeyUtils.getAbsPerKeyUnit());
        return key >= this.getMin() && key <= this.getMax();
    }

    static isAbsCoordWithinKeySpace(inCoord) {
        return this.isAbsUnitWithinKeySpace(inCoord.x) && this.isAbsUnitWithinKeySpace(inCoord.y);
    }

    static getAbsAsKeyUnit(inAbs) {
        // Keys are integer only. Converting from Abs to Key, then back to Key will not result in the original Abs value.
        // I'm clamping abs here to ensure key validity, so don't validate abs with this.
        // To optimize var as 32 bit integer (or default is float): x |= 0, of x = x | 0;
        // Clamp is still done or the value walks around.
        return CoordKeyUtils.clamp(Math.floor(inAbs / CoordKeyUtils.getAbsPerKeyUnit())) | 0;
    }

    static getAbsCoordAsKeyCoord(inCoord) {
        const coordObj = CoordKeyUtils.getAbsCoordAsKeyCoordObj(inCoord);
        return CoordKeyUtils.makeKey(coordObj.x, coordObj.y);
    }

    static getAbsCoordAsKeyCoordObj(inCoord) {
        return { x: CoordKeyUtils.getAbsAsKeyUnit(inCoord.x), y: CoordKeyUtils.getAbsAsKeyUnit(inCoord.y) };
    }

    static getKeyCoordAsAbsCoord(inCoord) {
        const coordObj = CoordKeyUtils.readKey(inCoord);
        coordObj.x = CoordKeyUtils.getKeyUnitAsAbs(coordObj.x);
        coordObj.y = CoordKeyUtils.getKeyUnitAsAbs(coordObj.y);
        return coordObj;
    }

    static getKeyCoordObjAsKeyCoord(inCoordObj) {
        return CoordKeyUtils.makeKey(inCoordObj.x, inCoordObj.y);
    }
}