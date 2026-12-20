export function validateProfile(profile) {
  if (!profile || typeof profile !== "object") throw new Error("profile.json must be an object");
  for (const key of ["name", "handle", "headline", "email", "website"]) {
    if (!profile[key]) throw new Error(`profile.json missing required field: ${key}`);
  }
  profile.experience = profile.experience || [];
  profile.education = profile.education || [];
  profile.certifications = profile.certifications || [];
  profile.projects = profile.projects || [];
  profile.socials = profile.socials || [];
  return profile;
}
