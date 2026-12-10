import { ChevronRight } from "lucide-react";
import Link from "next/link";

type Props = {
    label: string;
    href: string;
    current: string;
    color?: string;
};

export default function Breadcrumb({
    label,
    href,
    current,
    color = "text-white",
}: Props) {
    return (
        <nav aria-label="Breadcrumb" className="mb-5 text-sm">
            <ol className="flex min-w-0 items-center gap-2">
                <li className="shrink-0">
                    <Link href={href} className={`${color} opacity-70 transition-opacity hover:opacity-100`}>
                        {label}
                    </Link>
                </li>

                <li aria-hidden="true" className="shrink-0">
                    <ChevronRight size={14} className={`${color} opacity-70`}/>
                </li>

                <li className={`min-w-0 flex-1 truncate ${color}`}>
                    {current}
                </li>
            </ol>
        </nav>
    );
}