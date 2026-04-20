"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabaseClient";

type HumorFlavor = {
  id: number;
  created_datetime_utc: string | null;
  modified_datetime_utc?: string | null;
  description: string | null;
  slug: string | null;
};

type HumorFlavorStep = any;

export default function HumorFlavorsPage() {
  const [rows, setRows] = useState<HumorFlavor[]>([]);
  const [loading, setLoading] = useState(true);

  const [newSlug, setNewSlug] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");

  async function loadRows() {
    setLoading(true);

    const { data, error } = await supabase
      .from("humor_flavors")
      .select("id, created_datetime_utc, modified_datetime_utc, slug, description")
      .order("id", { ascending: false });

    console.log("humor_flavors data =", data);
    console.log("humor_flavors error =", error);

    if (!error && data) {
      setRows(data);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadRows();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    const { error } = await supabase.from("humor_flavors").insert([
      {
        slug: newSlug || null,
        description: newDescription || null,
        created_by_user_id: userId,
        modified_by_user_id: userId,
      },
    ]);

    console.log("create humor_flavor error =", error);

    if (!error) {
      setNewSlug("");
      setNewDescription("");
      loadRows();
    }
  }

  function startEdit(row: HumorFlavor) {
    setEditingId(row.id);
    setEditSlug(row.slug ?? "");
    setEditDescription(row.description ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditSlug("");
    setEditDescription("");
  }

  async function handleUpdate(id: number) {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    const { error } = await supabase
      .from("humor_flavors")
      .update({
        slug: editSlug || null,
        description: editDescription || null,
        modified_by_user_id: userId,
      })
      .eq("id", id);

    console.log("update humor_flavor error =", error);

    if (!error) {
      cancelEdit();
      loadRows();
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this humor flavor?")) return;

    const { error } = await supabase
      .from("humor_flavors")
      .delete()
      .eq("id", id);

    console.log("delete humor_flavor error =", error);

    if (!error) {
      loadRows();
    }
  }

  async function handleDuplicate(row: HumorFlavor) {
    const newSlugName = window.prompt("Enter new unique slug name:");

    if (!newSlugName || !newSlugName.trim()) return;

    const trimmedSlug = newSlugName.trim();

    const { data: existing, error: existingError } = await supabase
      .from("humor_flavors")
      .select("id")
      .eq("slug", trimmedSlug)
      .maybeSingle();

    console.log("check existing duplicate slug error =", existingError);

    if (existing) {
      alert("Slug already exists. Please choose a unique slug.");
      return;
    }

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    const { data: newFlavor, error: createError } = await supabase
      .from("humor_flavors")
      .insert([
        {
          slug: trimmedSlug,
          description: row.description,
          created_by_user_id: userId,
          modified_by_user_id: userId,
        },
      ])
      .select("id")
      .single();

    console.log("duplicate create humor_flavor error =", createError);

    if (createError || !newFlavor) {
      alert("Could not duplicate humor flavor.");
      return;
    }

    const { data: steps, error: stepsError } = await supabase
    .from("humor_flavor_steps")
    .select("*")
    .eq("humor_flavor_id", row.id)
    .order("order_by", { ascending: true });
  
  console.log("original steps =", steps);
  console.log("fetch original steps error =", stepsError);

    if (stepsError) {
      alert("New humor flavor was created, but steps could not be copied.");
      loadRows();
      return;
    }

    if (steps && steps.length > 0) {
      const copiedSteps = steps.map((step: any) => ({
        humor_flavor_id: newFlavor.id,
        order_by: step.order_by,
        llm_system_prompt: step.llm_system_prompt,
        llm_user_prompt: step.llm_user_prompt,
        description: step.description,
        llm_input_type_id: step.llm_input_type_id,
        llm_output_type_id: step.llm_output_type_id,
        llm_model_id: step.llm_model_id,
        humor_flavor_step_type_id: step.humor_flavor_step_type_id,
        llm_temperature: step.llm_temperature,
        created_by_user_id: userId,
        modified_by_user_id: userId,
      }));
    
      console.log("copiedSteps to insert =", copiedSteps);
    
      const { error: insertStepsError } = await supabase
        .from("humor_flavor_steps")
        .insert(copiedSteps);
    
      console.log("insert duplicated steps error =", insertStepsError);
    
      if (insertStepsError) {
        alert("Humor flavor duplicated, but copying steps failed.");
        loadRows();
        return;
      }
    }

    alert("Humor flavor duplicated successfully.");
    loadRows();
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Humor Flavors</h1>
          <Link href="/admin" className="text-blue-600 underline">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Create Humor Flavor</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              className="w-full border rounded-lg p-3"
              placeholder="Slug"
            />
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows={3}
              placeholder="Description"
            />
            <button
              type="submit"
              className="bg-black text-white px-5 py-3 rounded-xl"
            >
              Create Humor Flavor
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {loading ? (
            <p>Loading humor flavors...</p>
          ) : (
            rows.map((row) => (
              <div key={row.id} className="bg-white rounded-2xl shadow p-6">
                {editingId === row.id ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={editSlug}
                      onChange={(e) => setEditSlug(e.target.value)}
                      className="w-full border rounded-lg p-3"
                      placeholder="Slug"
                    />
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full border rounded-lg p-3"
                      rows={3}
                      placeholder="Description"
                    />
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleUpdate(row.id)}
                        className="bg-black text-white px-4 py-2 rounded-xl"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="bg-gray-300 px-4 py-2 rounded-xl"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="mb-2">
                      <span className="font-semibold">ID:</span> {row.id}
                    </p>
                    <p className="mb-2">
                      <span className="font-semibold">Slug:</span> {row.slug ?? "-"}
                    </p>
                    <p className="mb-2">
                      <span className="font-semibold">Description:</span> {row.description ?? "-"}
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      Created: {row.created_datetime_utc ?? "-"}
                      <br />
                      Modified: {row.modified_datetime_utc ?? "-"}
                    </p>

                    <div className="flex gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(row)}
                        className="bg-green-600 text-white px-4 py-2 rounded-xl"
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-xl"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}