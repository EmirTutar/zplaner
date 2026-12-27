import BoardPage from "@/modules/vision/board-page";

export default async function Page({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const { boardId } = await params;
  return <BoardPage boardId={boardId} />;
}
