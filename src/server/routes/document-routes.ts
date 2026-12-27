import { Router } from "express";
import type { Document } from "mongodb";

import type {
    DocumentService
} from "../../services/document-service.js";

import { HttpError } from "../errors/http-error.js";

import {
    parsePositiveInteger,
    parseObjectId,
    parseDocumentBody,
    parseFilter
} from "../validation/document-validation.js";

export function createDocumentRouter(
    documentService: DocumentService
) {
    const router = Router({
        mergeParams: true
    });

    router.get("/", async (req, res) => {
        const { databaseName, collectionName } =
            req.params as {
                databaseName: string;
                collectionName: string;
            };

        const page = parsePositiveInteger(
            req.query.page,
            "page",
            1,
            10000
        );

        const pageSize = parsePositiveInteger(
            req.query.pageSize,
            "pageSize",
            20,
            100
        );

        const filter = parseFilter(req.query.filter);

        const result =
            await documentService.queryDocuments<Document>(
                databaseName,
                collectionName,
                {
                    filter,
                    page,
                    pageSize
                }
            );

        res.status(200).json({
            data: result
        });
    });

    router.post("/", async (req, res) => {
        const { databaseName, collectionName } =
            req.params as {
                databaseName: string;
                collectionName: string;
            };

        const document = parseDocumentBody(req.body);

        const result =
            await documentService.insertDocument<Document>(
                databaseName,
                collectionName,
                document
            );

        res.status(201).json({
            data: {
                insertedId: result.insertedId
            }
        });
    });

    router.patch("/:id", async (req, res) => {
        const { databaseName, collectionName, id } =
            req.params as {
                databaseName: string;
                collectionName: string;
                id: string;
            };

        const objectId = parseObjectId(id);
        const fields = parseDocumentBody(req.body);

        const result =
            await documentService.updateDocument<Document>(
                databaseName,
                collectionName,
                { _id: objectId },
                { $set: fields }
            );

        if (result.matchedCount === 0) {
            throw new HttpError(
                404,
                "Document not found"
            );
        }

        res.status(200).json({
            data: {
                matchedCount: result.matchedCount,
                modifiedCount: result.modifiedCount
            }
        });
    });

    router.delete("/:id", async (req, res) => {
        const { databaseName, collectionName, id } =
            req.params as {
                databaseName: string;
                collectionName: string;
                id: string;
            };

        const objectId = parseObjectId(id);

        const result =
            await documentService.deleteDocument<Document>(
                databaseName,
                collectionName,
                { _id: objectId }
            );

        if (result.deletedCount === 0) {
            throw new HttpError(
                404,
                "Document not found"
            );
        }

        res.status(204).end();
    });

    return router;
}