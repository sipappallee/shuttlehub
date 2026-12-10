import AdminLayout from "@/components/admin/AdminLayout";
import ArtikelForm from "@/components/admin/artikel/ArtikelForm";

export default function TambahArtikelPage() {
    return (
        <AdminLayout title="">
            <ArtikelForm mode="tambah" />
        </AdminLayout>
    );
}
