// track searches made by user
import { Client, Databases, ID, Query } from "react-native-appwrite";

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // The Appwrite Endpoint
    .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!); // Appwrite project ID

console.log("✅ Appwrite Client Initialized");
console.log("➡️  Database ID:", DATABASE_ID);
console.log("➡️  Table ID:", TABLE_ID);

const database = new Databases(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
    console.log("\n🔎 Function triggered: updateSearchCount()");
    console.log("➡️  Search term:", query);
    console.log("🎬 Movie received:", movie.title);

    try {
        console.log("📡 Checking if document exists in Appwrite DB...");
        
        const result = await database.listDocuments(DATABASE_ID, TABLE_ID, [
            Query.equal('searchTerm', query)
        ]);

        console.log("✅ DB Response received:", result.documents);

        if (result.documents.length > 0) {
            console.log("🔁 Existing record found, updating count...");
            const existingMovie = result.documents[0];

            const updated = await database.updateDocument(
                DATABASE_ID,
                TABLE_ID,
                existingMovie.$id,
                { count: existingMovie.count + 1 }
            );

            console.log("✅ Update successful:", updated);

        } else {
            console.log("🆕 No existing record, creating new document...");

            const newDoc = await database.createDocument(
                DATABASE_ID,
                TABLE_ID,
                ID.unique(),
                {
                    searchTerm: query,
                    movie_id: movie.id,
                    count: 1,
                    title: movie.title,
                    poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                }
            );

            console.log("✅ Document created successfully:", newDoc);
        }

    } catch (error) {
        console.log("❌ Appwrite error occurred!");
        console.log(JSON.stringify(error, null, 2));
        throw error;
    }
};

export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined > => {
    try {
        const result = await database.listDocuments(DATABASE_ID, TABLE_ID, [
            Query.limit(5),
            Query.orderDesc('count'),
        ])

        return result.documents as unknown as TrendingMovie[];
    } catch (error) {
        console.log(error);
        return undefined;
    }
}

// testing