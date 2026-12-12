/** Only controls navigation in this local UI prototype. Never grants API access. */
export const teamReviewDefault = true;

export function prototypeMode(
  screen: string | null,
  demo: string | null,
  comparing: boolean,
) {
  const explicit = screen !== null && screen !== "";
  const id = explicit ? Number(screen) : undefined;
  // Direct links to the auth designs and the frame catalog remain inspectable.
  const authPreview =
    id !== undefined &&
    (id < 1000 || [1933, 2411, 11063, 27525, 28460].includes(id));
  const teamReview =
    !comparing &&
    !authPreview &&
    (demo === null ? teamReviewDefault : demo === "1");
  return { teamReview, initial: id ?? (teamReview ? 1683 : 4) };
}

export function authMenu(id: number, label: string) {
  return (
    [26480, 27879, 34551].includes(id) &&
    /^(Đăng xuất|Đổi mật khẩu|Bảo mật tài khoản)( ›)?$/.test(label)
  );
}
