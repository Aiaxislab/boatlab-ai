// サイト全体の設定。client に番号を入れると、審査用のタグと ads.txt が自動で付く。
// enabled を true にするまで広告は出ない（true にするとプライバシーポリシーの広告の段落も自動で切り替わる）
window.GF_CONFIG = {
  ads: {
    enabled: false,
    client: "", // 例: "ca-pub-0000000000000000"
    slots: { home: "", questEnd: "", lesson: "", lessonEnd: "" },
  },
};
