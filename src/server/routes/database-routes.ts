import { Router } from "express";

import type {
    DatabaseService
} from "../../services/database-service.js";

export function createDatabaseRouter(
    databaseService: DatabaseService
) {
    const router = Router();

    router.get("/", async (_req, res) => {
        const databases =
            await databaseService.listDatabase();

        res.status(200).json({
            data: databases
        });
    });

    router.get(
        "/:databaseName/collections",
        async (req, res) => {
            const { databaseName } = req.params;

            const collections =
                await databaseService.listCollections(
                    databaseName
                );

            res.status(200).json({
                data: collections
            });
        }
    );

    return router;
}