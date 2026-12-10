"use client";

import { useParams } from "next/navigation";
import TurnamenFormEdit from "@/components/admin/turnamen/TurnamenFormEdit";

export default function EditTurnamenPage() {
    const { id } = useParams<{ id: string }>();

    return <TurnamenFormEdit id={Number(id)} />;
}