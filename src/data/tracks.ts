export interface TrackCourse {
  slug: string;
  label: string;
}

export interface Track {
  slug: string;
  title: string;
  description: string;
  courses: TrackCourse[];
}

/** В каркасе треки не заданы — их добавляет автор платформы. */
export const tracks: Track[] = [];
