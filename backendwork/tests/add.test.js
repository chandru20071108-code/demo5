
import { add, subtract } from "../utils/calculator.js";

describe("Calculator testing", () => {

    test("should add two numbers", () => {
        expect(add(2, 3)).toBe(5);
    });

    test("should subtract two numbers", () => {
        expect(subtract(5, 3)).toBe(2);
    });

});
