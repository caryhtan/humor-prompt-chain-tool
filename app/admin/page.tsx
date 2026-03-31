"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

const cards = [
  {
    href: "/admin/humor-flavors",
    title: "Humor Flavors",
    description: "Create, update, and delete humor flavors",
  },
  {
    href: "/admin/humor-flavor-steps",
    title: "Humor Flavor Steps",
    description: "Create, update, delete, and reorder humor flavor steps",
  },
  {
    href: "/admin/humor-mix",
    title: "Humor Mix",
    description: "Read and update humor mix",
  },
];

export default function AdminPage() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">Prompt Chain Tool</h1>
          <button
            onClick={handleLogout}
            className="bg-black text-white px-4 py-2 rounded-xl"
          >
            Log out
          </button>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className="block">
              <div className="bg-white rounded-2xl shadow p-6 hover:shadow-lg transition">
                <h2 className="text-xl font-semibold mb-2">{card.title}</h2>
                <p className="text-gray-600">{card.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}