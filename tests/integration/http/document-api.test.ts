import {
    describe,
    it,
    expect,
    beforeAll,
    beforeEach,
    afterAll
} from "vitest";

import request from "supertest";
import { ObjectId } from "mongodb";

import {
    createTestApp
} from "../../helpers/createTestApp.js";

describe("Document REST API", () => {
    let context: Awaited<
        ReturnType<typeof createTestApp>
    >;

    let baseUrl: string;

    beforeAll(async () => {
        context = await createTestApp();

        baseUrl =
            `/api/databases/${context.databaseName}` +
            "/collections/destinations/documents";
    });

    beforeEach(async () => {
        const collection = context.client
            .db(context.databaseName)
            .collection("destinations");

        await collection.deleteMany({});

        await collection.insertMany([
            {
                city: "Dublin",
                country: "Ireland",
                visited: true
            },
            {
                city: "Paris",
                country: "France",
                visited: true
            },
            {
                city: "Tokyo",
                country: "Japan",
                visited: false
            }
        ]);
    });

    afterAll(async () => {
        await context?.cleanup();
    });

    it("returns paginated documents", async () => {
        const response = await request(context.app)
            .get(baseUrl)
            .query({
                page: 1,
                pageSize: 2
            })
            .expect(200);

        expect(response.body.data.documents)
            .toHaveLength(2);

        expect(response.body.data.totalDocuments)
            .toBe(3);

        expect(response.body.data.totalPages)
            .toBe(2);

        expect(response.body.data.hasNextPage)
            .toBe(true);
    });

    it("filters documents by visited status", async () => {
        const response = await request(context.app)
            .get(baseUrl)
            .query({
                filter: JSON.stringify({
                    visited: true
                })
            })
            .expect(200);

        expect(response.body.data.totalDocuments)
            .toBe(2);

        expect(response.body.data.documents)
            .toHaveLength(2);

        expect(
            response.body.data.documents.every(
                (document: { visited: boolean }) =>
                    document.visited === true
            )
        ).toBe(true);
    });

    it("inserts a document into MongoDB", async () => {
        const response = await request(context.app)
            .post(baseUrl)
            .send({
                city: "Prague",
                country: "Czech Republic",
                visited: false
            })
            .expect(201);

        const insertedId = new ObjectId(
            response.body.data.insertedId
        );

        const document = await context.client
            .db(context.databaseName)
            .collection("destinations")
            .findOne({
                _id: insertedId
            });

        expect(document).toMatchObject({
            city: "Prague",
            country: "Czech Republic",
            visited: false
        });
    });

    it("updates an existing document", async () => {
        const collection = context.client
            .db(context.databaseName)
            .collection("destinations");

        const document = await collection.findOne({
            city: "Tokyo"
        });

        if (!document) {
            throw new Error("Missing test fixture");
        }

        const response = await request(context.app)
            .patch(`${baseUrl}/${document._id}`)
            .send({
                visited: true
            })
            .expect(200);

        expect(response.body.data).toEqual({
            matchedCount: 1,
            modifiedCount: 1
        });

        const updated = await collection.findOne({
            _id: document._id
        });

        expect(updated?.visited).toBe(true);
    });

    it("deletes an existing document", async () => {
        const collection = context.client
            .db(context.databaseName)
            .collection("destinations");

        const document = await collection.findOne({
            city: "Tokyo"
        });

        if (!document) {
            throw new Error("Missing test fixture");
        }

        await request(context.app)
            .delete(`${baseUrl}/${document._id}`)
            .expect(204);

        const deleted = await collection.findOne({
            _id: document._id
        });

        expect(deleted).toBeNull();
    });

    it("rejects an invalid page size", async () => {
        await request(context.app)
            .get(baseUrl)
            .query({ pageSize: 101 })
            .expect(400);
    });

    it("rejects an invalid document ID", async () => {
        await request(context.app)
            .delete(`${baseUrl}/invalid-id`)
            .expect(400);
    });

    it("rejects an empty document body", async () => {
        await request(context.app)
            .post(baseUrl)
            .send({})
            .expect(400);

        const count = await context.client
            .db(context.databaseName)
            .collection("destinations")
            .countDocuments();

        expect(count).toBe(3);
    });

    it("returns 404 when updating a missing document", async () => {
        const id = new ObjectId();

        await request(context.app)
            .patch(`${baseUrl}/${id}`)
            .send({ visited: true })
            .expect(404);
    });

    it("returns 404 when deleting a missing document", async () => {
        const id = new ObjectId();

        await request(context.app)
            .delete(`${baseUrl}/${id}`)
            .expect(404);
    });

    it("rejects unsupported filter operators", async () => {
        await request(context.app)
            .get(baseUrl)
            .query({
                filter: JSON.stringify({
                    city: {
                        $ne: null
                    }
                })
            })
            .expect(400);
    });

    it("handles an unchanged document update", async () => {
        const collection = context.client
            .db(context.databaseName)
            .collection("destinations");

        const document = await collection.findOne({
            city: "Tokyo"
        });

        if (!document) {
            throw new Error("Missing test fixture");
        }

        const response = await request(context.app)
            .patch(`${baseUrl}/${document._id}`)
            .send({
                visited: false
            })
            .expect(200);

        expect(response.body.data).toEqual({
            matchedCount: 1,
            modifiedCount: 0
        });
    });
});