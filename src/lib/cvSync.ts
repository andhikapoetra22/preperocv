import { getSupabase } from "./supabase";
import { CV } from "../types";

/**
 * Fetches all CVs from the Supabase database for the logged-in user.
 */
export async function fetchUserCVs(): Promise<CV[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data, error } = await supabase
      .from("user_cvs")
      .select("cv_data")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching CVs from Supabase:", error);
      throw error;
    }

    if (data) {
      return data.map((row: any) => row.cv_data as CV);
    }
    return [];
  } catch (err) {
    console.error("Failed to fetch CVs:", err);
    return null;
  }
}

/**
 * Saves or updates a single CV in the Supabase database.
 */
export async function saveUserCV(cv: CV): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    const userId = session.user.id;

    const { error } = await supabase
      .from("user_cvs")
      .upsert({
        id: cv.id,
        user_id: userId,
        name: cv.name || "Untitled CV",
        cv_data: cv,
        updated_at: new Date().toISOString()
      }, {
        onConflict: "id"
      });

    if (error) {
      console.error("Error saving CV to Supabase:", error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error("Failed to save CV:", err);
    return false;
  }
}

/**
 * Deletes a single CV from the Supabase database.
 */
export async function deleteUserCV(cvId: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return false;

    const { error } = await supabase
      .from("user_cvs")
      .delete()
      .eq("id", cvId);

    if (error) {
      console.error("Error deleting CV from Supabase:", error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error("Failed to delete CV:", err);
    return false;
  }
}

/**
 * Synchronizes local anonymous CVs to the database after successful login.
 */
export async function syncLocalCVsToDatabase(localCVs: CV[]): Promise<CV[]> {
  const supabase = getSupabase();
  if (!supabase) return localCVs;

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return localCVs;

    const userId = session.user.id;

    // Fetch existing CVs in the database
    const dbCVs = await fetchUserCVs();
    
    if (dbCVs === null) return localCVs;

    const dbCVIds = new Set(dbCVs.map(c => c.id));

    // Upload local CVs that aren't already in the database
    const toUpload = localCVs.filter(cv => !dbCVIds.has(cv.id));

    if (toUpload.length > 0) {
      const upsertData = toUpload.map(cv => ({
        id: cv.id,
        user_id: userId,
        name: cv.name || "Untitled CV",
        cv_data: cv,
        updated_at: new Date().toISOString()
      }));

      const { error } = await supabase
        .from("user_cvs")
        .upsert(upsertData, { onConflict: "id" });

      if (error) {
        console.error("Error batch syncing local CVs to Supabase:", error);
      } else {
        console.log(`Successfully synced ${toUpload.length} local CVs to database.`);
      }
    }

    // Return the combined/latest list from the database
    const finalCVs = await fetchUserCVs();
    return finalCVs || dbCVs;
  } catch (err) {
    console.error("Failed to sync local CVs:", err);
    return localCVs;
  }
}
