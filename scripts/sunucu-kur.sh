#!/usr/bin/env bash
# Atanıyosun ilan toplayıcı — Türkiye'deki sunucuya tek seferlik kurulum.
# Root olarak çalıştırılır:
#   curl -fsSL https://raw.githubusercontent.com/ataniyosun/ataniyosun.github.io/main/scripts/sunucu-kur.sh | bash
set -euo pipefail

DEPO="git@github.com:ataniyosun/ataniyosun.github.io.git"
KUL=atn
EV=/home/$KUL
KLASOR=$EV/ataniyosun

say() { printf '\n\033[1;35m== %s\033[0m\n' "$1"; }

[ "$(id -u)" = 0 ] || { echo "Bu betiği root olarak çalıştır."; exit 1; }

say "1/6 Paketler kuruluyor (birkaç dakika sürebilir)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git nodejs npm cron ca-certificates curl >/dev/null
timedatectl set-timezone Europe/Istanbul || true
systemctl enable --now cron >/dev/null 2>&1 || true
NV=$(node -p 'process.versions.node.split(".")[0]')
if [ "$NV" -lt 20 ]; then
  say "Node $NV eski, Node 22 kuruluyor"
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
echo "Node $(node -v), git $(git --version | cut -d' ' -f3)"

say "2/6 '$KUL' kullanıcısı hazırlanıyor"
id $KUL >/dev/null 2>&1 || useradd -m -s /bin/bash $KUL

say "3/6 GitHub anahtarı"
sudo -u $KUL mkdir -p $EV/.ssh
[ -f $EV/.ssh/id_ed25519 ] || sudo -u $KUL ssh-keygen -q -t ed25519 -N "" -C "ataniyosun-sunucu" -f $EV/.ssh/id_ed25519
sudo -u $KUL sh -c "ssh-keyscan -t ed25519 github.com >> $EV/.ssh/known_hosts 2>/dev/null"
echo
echo "Aşağıdaki satırın TAMAMINI kopyala (ssh-ed25519 ile başlıyor):"
echo
cat $EV/.ssh/id_ed25519.pub
echo
echo "GitHub'da depo > Settings > Deploy keys > Add deploy key"
echo "Title: sunucu   Key: kopyaladığın satır   'Allow write access' işaretli olsun."
echo
until { sudo -u $KUL ssh -o BatchMode=yes -T git@github.com 2>&1 || true; } | grep -q "successfully authenticated"; do
  read -r -p "Anahtarı GitHub'a ekleyince Enter'a bas... " _ </dev/tty
done
echo "GitHub bağlantısı tamam."

say "4/6 Depo indiriliyor"
if [ -d $KLASOR/.git ]; then sudo -u $KUL git -C $KLASOR pull -q --rebase; else sudo -u $KUL git clone -q $DEPO $KLASOR; fi
sudo -u $KUL git -C $KLASOR config user.name "ataniyosun-sunucu"
sudo -u $KUL git -C $KLASOR config user.email "ataniyosun-sunucu@users.noreply.github.com"

say "5/6 Çalıştırma betiği ve zamanlama"
cat > $EV/calistir.sh <<'EOF'
#!/usr/bin/env bash
# Günde 4 kez cron çalıştırır. Aynı anda iki kopya çalışmaz.
exec 9>/tmp/atn.kilit; flock -n 9 || exit 0
cd "$HOME/ataniyosun" || exit 1
{
  echo "===== $(date '+%d.%m.%Y %H:%M')"
  git fetch -q origin main && git reset -q --hard origin/main
  node scripts/topla.mjs
  if [ -n "$(git status --porcelain data/kamu-ilan.js)" ]; then
    git add data/kamu-ilan.js
    git commit -q -m "İlanlar güncellendi (sunucu)"
    git push -q origin HEAD:main && echo "Gönderildi."
  else
    echo "Değişiklik yok."
  fi
} >> "$HOME/kayit.log" 2>&1
tail -n 3000 "$HOME/kayit.log" > "$HOME/kayit.tmp" && mv "$HOME/kayit.tmp" "$HOME/kayit.log"
EOF
chown $KUL:$KUL $EV/calistir.sh; chmod 755 $EV/calistir.sh
# Türkiye saatiyle 07.17, 11.17, 15.17, 19.17
printf "CRON_TZ=Europe/Istanbul\n17 7,11,15,19 * * * %s/calistir.sh\n" "$EV" | crontab -u $KUL -
crontab -u $KUL -l | grep -q calistir.sh || { echo "Zamanlama yazılamadı"; exit 1; }

say "6/6 İlk toplama şimdi çalışıyor (5–10 dakika sürer, kapatma)"
sudo -u $KUL -H $EV/calistir.sh || true
echo
echo "------ SONUÇ ------"
awk '/^=====/{b=""} {b=b $0 "\n"} END{printf "%s", b}' $EV/kayit.log | grep -E "✓|okunamadı|Toplam|Gönderildi|Değişiklik|rror" || tail -n 30 $EV/kayit.log
echo
echo "Kurulum bitti. Bu ekranın görüntüsünü gönder."
