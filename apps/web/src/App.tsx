import { useState, useEffect } from "react";

import { DatabaseList } from "./components/DatabaseList";
import { CollectionList } from "./components/CollectionList";
import { DocumentList } from "./components/DocumentList";

import type { DataService } from "./services/data-service";
import type { DatabaseDocument } from "./types/database";

import "./App.css";

interface AppProps {
  dataService: DataService;
}

function App({ dataService }: AppProps) {
  const [databases, setDatabases] =
    useState<string[]>([]);

  const [databasesLoading, setDatabasesLoading] =
    useState(true);

  const [databasesError, setDatabasesError] =
    useState<string | null>(null);

  const [selectedDatabase, setSelectedDatabase] =
    useState<string | null>(null);

  const [collections, setCollections] =
    useState<string[]>([]);

  const [collectionsLoading, setCollectionsLoading] =
    useState(false);

  const [collectionsError, setCollectionsError] =
    useState<string | null>(null);

  const [selectedCollection, setSelectedCollection] =
    useState<string | null>(null);

  const [documents, setDocuments] =
    useState<DatabaseDocument[]>([]);

  const [documentsLoading, setDocumentsLoading] =
    useState(false);

  const [documentsError, setDocumentsError] =
    useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadDatabases() {
      setDatabasesLoading(true);
      setDatabasesError(null);

      try {
        const result =
          await dataService.listDatabases();

        if (!ignore) {
          setDatabases(result);
        }
      } catch (error) {
        if (!ignore) {
          setDatabasesError(
            error instanceof Error
              ? error.message
              : "Failed to load databases"
          );
        }
      } finally {
        if (!ignore) {
          setDatabasesLoading(false);
        }
      }
    }

    void loadDatabases();

    return () => {
      ignore = true;
    };
  }, [dataService]);

  useEffect(() => {
    if (!selectedDatabase) {
      return;
    }

    let ignore = false;
    const databaseName = selectedDatabase;

    async function loadCollections() {
      setCollectionsLoading(true);
      setCollectionsError(null);
      setCollections([]);

      try {
        const result =
          await dataService.listCollections(
            databaseName
          );

        if (!ignore) {
          setCollections(result);
        }
      } catch (error) {
        if (!ignore) {
          setCollectionsError(
            error instanceof Error
              ? error.message
              : "Failed to load collections"
          );
        }
      } finally {
        if (!ignore) {
          setCollectionsLoading(false);
        }
      }
    }

    void loadCollections();

    return () => {
      ignore = true;
    };
  }, [dataService, selectedDatabase]);

  useEffect(() => {
    if (!selectedDatabase || !selectedCollection) {
      return;
    }

    let ignore = false;

    const databaseName = selectedDatabase;
    const collectionName = selectedCollection;

    async function loadDocuments() {
      setDocumentsLoading(true);
      setDocumentsError(null);
      setDocuments([]);

      try {
        const result =
          await dataService.findDocuments(
            databaseName,
            collectionName
          );

        if (!ignore) {
          setDocuments(result);
        }
      } catch (error) {
        if (!ignore) {
          setDocumentsError(
            error instanceof Error
              ? error.message
              : "Failed to load documents"
          );
        }
      } finally {
        if (!ignore) {
          setDocumentsLoading(false);
        }
      }
    }

    void loadDocuments();

    return () => {
      ignore = true;
    };
  }, [dataService, selectedDatabase, selectedCollection]);

  function handleDatabaseSelect(name: string) {
    if (name === selectedDatabase) {
      return;
    }

    setSelectedDatabase(name);
    setSelectedCollection(null);

    setCollections([]);
    setCollectionsError(null);
    setCollectionsLoading(true);

    setDocuments([]);
    setDocumentsError(null);
    setDocumentsLoading(false);
  }

  function handleCollectionSelect(name: string) {
    if (name === selectedCollection) {
      return;
    }

    setSelectedCollection(name);

    setDocuments([]);
    setDocumentsError(null);
    setDocumentsLoading(true);
  }

  return (
    <div className="app">
      <h1>Database Studio AI</h1>

      <div className="app-content">
        <aside className="sidebar">

          {/* Database navigation */}

          {databasesLoading ? (
            <p>Loading databases...</p>
          ) : databasesError ? (
            <p role="alert">{databasesError}</p>
          ) : databases.length === 0 ? (
            <p>No databases found.</p>
          ) : (
            <DatabaseList
              databases={databases}
              selectedDatabase={selectedDatabase}
              onSelect={handleDatabaseSelect}
            />
          )}

          {/* Collection navigation */}

          {selectedDatabase && (
            <>
              {collectionsLoading ? (
                <p>Loading collections...</p>
              ) : collectionsError ? (
                <p role="alert">
                  {collectionsError}
                </p>
              ) : (
                <CollectionList
                  collections={collections}
                  selectedCollection={
                    selectedCollection
                  }
                  onSelect={
                    handleCollectionSelect
                  }
                />
              )}
            </>
          )}
        </aside>

        {/* Document workspace */}

        <main className="workspace">
          {!selectedDatabase || !selectedCollection ? (
            <p>Select a collection to get started.</p>
          ) : (
            <>
              <h2>
                {selectedDatabase}.
                {selectedCollection}
              </h2>

              {documentsLoading ? (
                <p>Loading documents...</p>
              ) : documentsError ? (
                <p role="alert">
                  {documentsError}
                </p>
              ) : (
                <DocumentList
                  documents={documents}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;