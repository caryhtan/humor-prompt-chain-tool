"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabaseClient";

type Step = {
  id: number;
  humor_flavor_id: number | null;
  llm_temperature: number | null;
  order_by: number | null;
  llm_input_type_id: number | null;
  llm_output_type_id: number | null;
  llm_model_id: number | null;
  humor_flavor_step_type_id: number | null;
  llm_system_prompt: string | null;
  llm_user_prompt: string | null;
  description: string | null;
};

export default function HumorFlavorStepsPage() {
  const [rows, setRows] = useState<Step[]>([]);
  const [loading, setLoading] = useState(true);

  const [newFlavorId, setNewFlavorId] = useState("");
  const [newTemperature, setNewTemperature] = useState("");
  const [newOrder, setNewOrder] = useState("");
  const [newInputTypeId, setNewInputTypeId] = useState("");
  const [newOutputTypeId, setNewOutputTypeId] = useState("");
  const [newModelId, setNewModelId] = useState("");
  const [newStepTypeId, setNewStepTypeId] = useState("");
  const [newSystemPrompt, setNewSystemPrompt] = useState("");
  const [newUserPrompt, setNewUserPrompt] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFlavorId, setEditFlavorId] = useState("");
  const [editTemperature, setEditTemperature] = useState("");
  const [editOrder, setEditOrder] = useState("");
  const [editInputTypeId, setEditInputTypeId] = useState("");
  const [editOutputTypeId, setEditOutputTypeId] = useState("");
  const [editModelId, setEditModelId] = useState("");
  const [editStepTypeId, setEditStepTypeId] = useState("");
  const [editSystemPrompt, setEditSystemPrompt] = useState("");
  const [editUserPrompt, setEditUserPrompt] = useState("");
  const [editDescription, setEditDescription] = useState("");

  async function loadRows() {
    setLoading(true);

    const { data, error } = await supabase
      .from("humor_flavor_steps")
      .select(
        "id, humor_flavor_id, llm_temperature, order_by, llm_input_type_id, llm_output_type_id, llm_model_id, humor_flavor_step_type_id, llm_system_prompt, llm_user_prompt, description"
      )
      .order("humor_flavor_id", { ascending: false })
      .order("order_by", { ascending: true });

    console.log("humor_flavor_steps data =", data);
    console.log("humor_flavor_steps error =", error);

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

    const { error } = await supabase.from("humor_flavor_steps").insert([
      {
        humor_flavor_id: Number(newFlavorId),
        llm_temperature:
          newTemperature.trim() === "" ? null : Number(newTemperature),
        order_by: Number(newOrder),
        llm_input_type_id: Number(newInputTypeId),
        llm_output_type_id: Number(newOutputTypeId),
        llm_model_id: Number(newModelId),
        humor_flavor_step_type_id: Number(newStepTypeId),
        llm_system_prompt: newSystemPrompt || null,
        llm_user_prompt: newUserPrompt || null,
        description: newDescription || null,
        created_by_user_id: userId,
        modified_by_user_id: userId,
      },
    ]);

    console.log(
      "create humor_flavor_step error =",
      JSON.stringify(error, null, 2)
    );

    if (!error) {
      setNewFlavorId("");
      setNewTemperature("");
      setNewOrder("");
      setNewInputTypeId("");
      setNewOutputTypeId("");
      setNewModelId("");
      setNewStepTypeId("");
      setNewSystemPrompt("");
      setNewUserPrompt("");
      setNewDescription("");
      loadRows();
    }
  }

  function startEdit(row: Step) {
    setEditingId(row.id);
    setEditFlavorId(row.humor_flavor_id?.toString() ?? "");
    setEditTemperature(row.llm_temperature?.toString() ?? "");
    setEditOrder(row.order_by?.toString() ?? "");
    setEditInputTypeId(row.llm_input_type_id?.toString() ?? "");
    setEditOutputTypeId(row.llm_output_type_id?.toString() ?? "");
    setEditModelId(row.llm_model_id?.toString() ?? "");
    setEditStepTypeId(row.humor_flavor_step_type_id?.toString() ?? "");
    setEditSystemPrompt(row.llm_system_prompt ?? "");
    setEditUserPrompt(row.llm_user_prompt ?? "");
    setEditDescription(row.description ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditFlavorId("");
    setEditTemperature("");
    setEditOrder("");
    setEditInputTypeId("");
    setEditOutputTypeId("");
    setEditModelId("");
    setEditStepTypeId("");
    setEditSystemPrompt("");
    setEditUserPrompt("");
    setEditDescription("");
  }

  async function handleUpdate(id: number) {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    const { error } = await supabase
      .from("humor_flavor_steps")
      .update({
        humor_flavor_id: Number(editFlavorId),
        llm_temperature:
          editTemperature.trim() === "" ? null : Number(editTemperature),
        order_by: Number(editOrder),
        llm_input_type_id: Number(editInputTypeId),
        llm_output_type_id: Number(editOutputTypeId),
        llm_model_id: Number(editModelId),
        humor_flavor_step_type_id: Number(editStepTypeId),
        llm_system_prompt: editSystemPrompt || null,
        llm_user_prompt: editUserPrompt || null,
        description: editDescription || null,
        modified_by_user_id: userId,
      })
      .eq("id", id);

    console.log(
      "update humor_flavor_step error =",
      JSON.stringify(error, null, 2)
    );

    if (!error) {
      cancelEdit();
      loadRows();
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this step?")) return;

    const { error } = await supabase
      .from("humor_flavor_steps")
      .delete()
      .eq("id", id);

    console.log(
      "delete humor_flavor_step error =",
      JSON.stringify(error, null, 2)
    );

    if (!error) {
      loadRows();
    }
  }

  async function moveStep(id: number, direction: "up" | "down") {
    const current = rows.find((row) => row.id === id);
    if (!current) return;

    const sameFlavorSteps = rows
      .filter((row) => row.humor_flavor_id === current.humor_flavor_id)
      .sort((a, b) => (a.order_by ?? 0) - (b.order_by ?? 0));

    const currentIndex = sameFlavorSteps.findIndex((row) => row.id === id);
    if (currentIndex === -1) return;

    const swapIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (swapIndex < 0 || swapIndex >= sameFlavorSteps.length) return;

    const currentStep = sameFlavorSteps[currentIndex];
    const swapStep = sameFlavorSteps[swapIndex];

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    const currentOrder = currentStep.order_by;
    const swapOrder = swapStep.order_by;

    const { error: firstError } = await supabase
      .from("humor_flavor_steps")
      .update({
        order_by: swapOrder,
        modified_by_user_id: userId,
      })
      .eq("id", currentStep.id);

    if (firstError) {
      console.log("move first error =", JSON.stringify(firstError, null, 2));
      return;
    }

    const { error: secondError } = await supabase
      .from("humor_flavor_steps")
      .update({
        order_by: currentOrder,
        modified_by_user_id: userId,
      })
      .eq("id", swapStep.id);

    console.log("move second error =", JSON.stringify(secondError, null, 2));

    if (!secondError) {
      loadRows();
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Humor Flavor Steps</h1>
          <Link href="/admin" className="text-blue-600 underline">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Create Step</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="number"
                value={newFlavorId}
                onChange={(e) => setNewFlavorId(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Humor Flavor ID"
              />
              <input
                type="number"
                step="0.1"
                value={newTemperature}
                onChange={(e) => setNewTemperature(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="LLM Temperature"
              />
              <input
                type="number"
                value={newOrder}
                onChange={(e) => setNewOrder(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Order"
              />
              <input
                type="number"
                value={newInputTypeId}
                onChange={(e) => setNewInputTypeId(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Input Type ID"
              />
              <input
                type="number"
                value={newOutputTypeId}
                onChange={(e) => setNewOutputTypeId(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Output Type ID"
              />
              <input
                type="number"
                value={newModelId}
                onChange={(e) => setNewModelId(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="LLM Model ID"
              />
              <input
                type="number"
                value={newStepTypeId}
                onChange={(e) => setNewStepTypeId(e.target.value)}
                className="w-full border rounded-lg p-3"
                placeholder="Step Type ID"
              />
            </div>

            <textarea
              value={newSystemPrompt}
              onChange={(e) => setNewSystemPrompt(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows={4}
              placeholder="LLM System Prompt"
            />

            <textarea
              value={newUserPrompt}
              onChange={(e) => setNewUserPrompt(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows={4}
              placeholder="LLM User Prompt"
            />

            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full border rounded-lg p-3"
              rows={2}
              placeholder="Description (optional)"
            />

            <button
              type="submit"
              className="bg-black text-white px-5 py-3 rounded-xl"
            >
              Create Step
            </button>
          </form>
        </div>

        {loading ? (
          <p>Loading humor flavor steps...</p>
        ) : (
          <div className="space-y-4">
            {rows.map((row) => (
              <div key={row.id} className="bg-white rounded-2xl shadow p-6">
                {editingId === row.id ? (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <input
                        type="number"
                        value={editFlavorId}
                        onChange={(e) => setEditFlavorId(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="Humor Flavor ID"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={editTemperature}
                        onChange={(e) => setEditTemperature(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="LLM Temperature"
                      />
                      <input
                        type="number"
                        value={editOrder}
                        onChange={(e) => setEditOrder(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="Order"
                      />
                      <input
                        type="number"
                        value={editInputTypeId}
                        onChange={(e) => setEditInputTypeId(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="Input Type ID"
                      />
                      <input
                        type="number"
                        value={editOutputTypeId}
                        onChange={(e) => setEditOutputTypeId(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="Output Type ID"
                      />
                      <input
                        type="number"
                        value={editModelId}
                        onChange={(e) => setEditModelId(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="LLM Model ID"
                      />
                      <input
                        type="number"
                        value={editStepTypeId}
                        onChange={(e) => setEditStepTypeId(e.target.value)}
                        className="w-full border rounded-lg p-3"
                        placeholder="Step Type ID"
                      />
                    </div>

                    <textarea
                      value={editSystemPrompt}
                      onChange={(e) => setEditSystemPrompt(e.target.value)}
                      className="w-full border rounded-lg p-3"
                      rows={4}
                      placeholder="LLM System Prompt"
                    />

                    <textarea
                      value={editUserPrompt}
                      onChange={(e) => setEditUserPrompt(e.target.value)}
                      className="w-full border rounded-lg p-3"
                      rows={4}
                      placeholder="LLM User Prompt"
                    />

                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full border rounded-lg p-3"
                      rows={2}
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
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <p><span className="font-semibold">ID:</span> {row.id}</p>
                      <p><span className="font-semibold">Flavor ID:</span> {row.humor_flavor_id ?? "-"}</p>
                      <p><span className="font-semibold">Order:</span> {row.order_by ?? "-"}</p>
                      <p><span className="font-semibold">Temperature:</span> {row.llm_temperature ?? "-"}</p>
                      <p><span className="font-semibold">Input Type ID:</span> {row.llm_input_type_id ?? "-"}</p>
                      <p><span className="font-semibold">Output Type ID:</span> {row.llm_output_type_id ?? "-"}</p>
                      <p><span className="font-semibold">LLM Model ID:</span> {row.llm_model_id ?? "-"}</p>
                      <p><span className="font-semibold">Step Type ID:</span> {row.humor_flavor_step_type_id ?? "-"}</p>
                    </div>

                    <div className="mb-4">
                      <p className="font-semibold">System Prompt:</p>
                      <p className="whitespace-pre-wrap break-words">{row.llm_system_prompt ?? "-"}</p>
                    </div>

                    <div className="mb-4">
                      <p className="font-semibold">User Prompt:</p>
                      <p className="whitespace-pre-wrap break-words">{row.llm_user_prompt ?? "-"}</p>
                    </div>

                    <div className="mb-4">
                      <p><span className="font-semibold">Description:</span> {row.description ?? "-"}</p>
                    </div>

                    <div className="flex gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => moveStep(row.id, "up")}
                        className="bg-gray-700 text-white px-4 py-2 rounded-xl"
                      >
                        Move Up
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(row.id, "down")}
                        className="bg-gray-700 text-white px-4 py-2 rounded-xl"
                      >
                        Move Down
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl"
                      >
                        Edit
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
            ))}
          </div>
        )}
      </div>
    </main>
  );
}