import type {
    Database,
    DatabaseDocument
} from "../types/database";

export const databases: Database[] = [
    {
        name: "admin",
        collections: ["system.version"]
    },
    {
        name: "config",
        collections: ["system.sessions"]
    },
    {
        name: "local",
        collections: ["startup_log"]
    },
    {
        name: "travel_db",
        collections: ["destinations", "trips", "users"]
    }
];

export const documentsByNamespace:
    Record<string, DatabaseDocument[]> = {
    "travel_db.destinations": [
        {
            _id: "1",
            city: "Dublin",
            country: "Ireland",
            visited: true
        },
        {
            _id: "2",
            city: "Tokyo",
            country: "Japan",
            visited: false
        }
    ],
    "travel_db.trips": [
        {
            _id: "3",
            destination: "Iceland",
            duration: 16
        }
    ],
    "travel_db.users": []
};