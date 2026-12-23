// ============================================================
//  ZAIN — edit your links here. Nothing else needs to change.
// ============================================================

export const LINKS = {
  // e.g. 'https://github.com/zainbhatti'
  github: '',

  // Repo link for each project. Leave '' until the repo is public —
  // the "View Repo" button will then say "Repo coming soon".
  repos: {
    motionlingo: '',
    procurement: '',
    stegolab: '',
  },

  email: 'zainbhatti.0803@gmail.com',
  linkedin: 'https://www.linkedin.com/in/zain-bhatti-9044aa293/',
};

// Put your CV in  public/cv.pdf  — the Download CV buttons pick it up.
export const CV_PATH = '/cv.pdf';
export const CV_DOWNLOAD_NAME = 'Zain-Bhatti-CV.pdf';

// Rotating avatar (hero). When the 360° frames are ready, put them in
// public/avatar/ as frame_001.webp, frame_002.webp, ... and set the count.
// While count is 0 the hero shows the still photo.
export const AVATAR_FRAMES = {
  count: 0,
  path: (i) => `/avatar/frame_${String(i).padStart(3, '0')}.webp`,
};
