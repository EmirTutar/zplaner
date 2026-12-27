import AgendaBookPage from "@/modules/agenda/book-page";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { bookId } = await params;
  const query = await searchParams;
  return <AgendaBookPage bookId={bookId} pageId={query.page} />;
}
