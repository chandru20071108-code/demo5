
import { jest, describe, test, expect, beforeAll, afterAll, afterEach } from "@jest/globals";
import dotenv from "dotenv";
import dns from "node:dns";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import User from "../models/User.js";

dotenv.config({ quiet: true });
dns.setServers(["8.8.8.8", "8.8.4.4"]);

jest.setTimeout(20000);

const testUser = {
    username: "Boovi",
    email: "boovi@gmail.com",
    password: "Boovi@123"
};

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
});

afterEach(async () => {
    await User.deleteMany({ email: testUser.email });
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("Authentication API Tests", () => {

    test("Register a new user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.statusCode).toBe(201);

        const user = await User.findOne({ email: testUser.email });

        expect(user).not.toBeNull();
        expect(user.username).toBe("Boovi");
        expect(user.role).toBe("user");
        expect(user.password).not.toBe(testUser.password);
    });

    test("Reject duplicate email registration", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/register")
            .send(testUser);

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe("Email already registered");
    });

    test("Login with valid credentials", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();
    });

    test("Reject incorrect password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: "WrongPassword@123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Reject unregistered email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@gmail.com",
                password: "Unknown@123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Reject profile access without token", async () => {
        const response = await request(app)
            .get("/api/auth/profile");

        expect(response.statusCode).toBe(401);
    });

    test("Fetch profile with valid token", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(testUser);

        const savedUser = await User.findOne({
            email: testUser.email
        });

        const login = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(login.statusCode).toBe(200);
        expect(login.body.token).toBeDefined();

        const response = await request(app)
            .get("/api/auth/profile")
            .set("Authorization", `Bearer ${login.body.token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.user.userId).toBe(savedUser._id.toString());
        expect(response.body.user.role).toBe("user");
        expect(response.body.user.tokenVersion).toBe(0);
    });

});
