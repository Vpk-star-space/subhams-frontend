const clock = new Intl.DateTimeFormat("en-IN", {
  timeZone:"Asia/Kolkata", hour:"numeric", minute:"2-digit", hour12:true,
});

export function recordedAt(tx) {
  const stamp = tx.created_at || tx.createdAt;
  if (!stamp || !/[T ]\d{2}:\d{2}/.test(stamp)) return null;
  const instant = new Date(stamp);
  return Number.isFinite(instant.getTime()) ? instant : null;
}

export function recordedTime(tx) {
  const instant = recordedAt(tx);
  return instant ? clock.format(instant) : "";
}
