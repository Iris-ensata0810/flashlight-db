/**
 * サイト全体設定 & Googleフォーム（UGC：実測データ提供・誤り指摘）連携設定
 *
 * Googleフォームを作成したら、以下の formBaseUrl と各 entry ID を設定するだけで、
 * 全アイテム詳細ページの「誤り指摘・実測データ投稿」ボタンが
 * 商品名・ID自動入力済みの事前入力URLとして動作します。
 */
export const UGC_FORM_CONFIG = {
  /** 例: "https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform" */
  formBaseUrl: '',
  /** Googleフォームの事前入力リンク取得で確認できる entry.xxxxx */
  entryIds: {
    itemId: 'entry.100000001',
    itemName: 'entry.100000002',
    reportType: 'entry.100000003',
  },
};

export function buildPrefilledUgcUrl(params: {
  itemId: string;
  itemName: string;
  reportType?: string;
}): string | null {
  if (!UGC_FORM_CONFIG.formBaseUrl) return null;

  const url = new URL(UGC_FORM_CONFIG.formBaseUrl);
  url.searchParams.set('usp', 'pp_url');
  url.searchParams.set(UGC_FORM_CONFIG.entryIds.itemId, params.itemId);
  url.searchParams.set(UGC_FORM_CONFIG.entryIds.itemName, params.itemName);
  if (params.reportType) {
    url.searchParams.set(UGC_FORM_CONFIG.entryIds.reportType, params.reportType);
  }
  return url.toString();
}
