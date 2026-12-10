
import dotenv from "dotenv";
import dns from "node:dns";
import request from "supertest";
import mongoose from "mongoose";
import { jest } from "@jest/globals";
import app from "../app.js";
import Task from "../models/Task.js";

dotenv.config({ quiet: true });
dns.setServers(["8.8.8.8", "8.8.4.4"]);

jest.setTimeout(20000);

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
});

afterEach(async () => {
    await Task.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("Task API", () => {

    test("should create a task", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Learn Express",
                description: "Practice REST APIs",
                status: "Pending",
                priority: "High"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.title).toBe("Learn Express");
        expect(response.body.description).toBe("Practice REST APIs");
        expect(response.body.status).toBe("Pending");
        expect(response.body.priority).toBe("High");
    });

    test("should get all tasks", async () => {
        await Task.create([
            {
                title: "Learn Node.js",
                description: "Backend development"
            },
            {
                title: "Learn MongoDB",
                description: "Database practice"
            }
        ]);

        const response = await request(app).get("/api/tasks");

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(2);
    });

    test("should get a task by ID", async () => {
        const task = await Task.create({
            title: "Learn React",
            description: "Frontend development"
        });

        const response = await request(app)
            .get(`/api/tasks/${task._id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.title).toBe("Learn React");
    });

    test("should reject invalid task ID", async () => {
        const response = await request(app)
            .get("/api/tasks/invalid-id");

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid task ID");
    });

    test("should reject task creation without title", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                description: "Missing title"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject invalid task status", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Learn Testing",
                status: "Started"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid status");
    });

    test("should reject invalid task priority", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Learn Testing",
                priority: "Urgent"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid priority");
    });

    test("should filter tasks by status", async () => {
        await Task.create([
            {
                title: "Pending Task",
                status: "Pending"
            },
            {
                title: "Completed Task",
                status: "Completed"
            }
        ]);

        const response = await request(app)
            .get("/api/tasks?status=Pending");

        expect(response.statusCode).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].status).toBe("Pending");
    });

    test("should update a task", async () => {
        const task = await Task.create({
            title: "Learn JavaScript",
            status: "Pending"
        });

        const response = await request(app)
            .put(`/api/tasks/${task._id}`)
            .send({
                title: "Learn Advanced JavaScript",
                status: "In Progress"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.title).toBe("Learn Advanced JavaScript");
        expect(response.body.status).toBe("In Progress");
    });

    test("should reject update without valid fields", async () => {
        const task = await Task.create({
            title: "Learn Java"
        });

        const response = await request(app)
            .put(`/api/tasks/${task._id}`)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("No valid fields provided");
    });

    test("should delete a task", async () => {
        const task = await Task.create({
            title: "Learn Python"
        });

        const response = await request(app)
            .delete(`/api/tasks/${task._id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Task deleted successfully");

        const deletedTask = await Task.findById(task._id);
        expect(deletedTask).toBeNull();
    });

    test("should return 404 when task does not exist", async () => {
        const taskId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/tasks/${taskId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe("Task not found");
    });

});
