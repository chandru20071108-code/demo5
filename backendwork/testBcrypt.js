
const bcrypt = require("bcryptjs");

const password = "boovi123";

async function encryptPassword() {
    const hashPassword = await bcrypt.hash(password, 12);

    console.log("Original:", password);
    console.log("Hashed:", hashPassword);

    const isMatch = await bcrypt.compare(password, hashPassword);
    console.log("Password Match:", isMatch);
}

encryptPassword();
