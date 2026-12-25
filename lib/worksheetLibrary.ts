import { createAdminClient } from '@/lib/supabase/admin';
import { hasOpenContentAccess } from '@/lib/openContentAccess';
import { REWARD_THRESHOLDS } from '@/lib/rewardThresholds';
import { getRewardProgress } from '@/lib/rewardProgress';
import { hasRewardCampaignFullAccess } from '@/lib/rewardCampaignAccess';

export type WorksheetFile = {
  id: string;
  course_id: string;
  title: string;
  exam_type: 'practice' | 'midterm' | 'final' | 'substitute' | 'quiz' | 'other';
  academic_term: string | null;
  file_name: string;
  mime_type: string | null;
  file_size: number;
  created_at: string;
  storage_provider: 'supabase' | 'r2' | 'public';
  signed_url?: string | null;
};

const FILE_BATCH_SIZE = 1000;

async function loadWorksheetFiles(db: ReturnType<typeof createAdminClient>, courseIds?: string[]) {
  const files: WorksheetFile[] = [];
  let offset = 0;

  while (true) {
    const query = db
      .from('admin_worksheets')
      .select('id,course_id,title,exam_type,academic_term,file_name,mime_type,file_size,created_at,storage_provider')
      .order('created_at', { ascending: false })
      .order('id')
      .range(offset, offset + FILE_BATCH_SIZE - 1);
    const { data, error } = await (courseIds ? query.in('course_id', courseIds) : query);

    if (error) return { files: [], error };

    const batch = (data ?? []) as WorksheetFile[];
    files.push(...batch);

    if (batch.length < FILE_BATCH_SIZE) break;
    offset += FILE_BATCH_SIZE;
  }

  return { files, error: null };
}

// A personal course selection only filters the library. Download rights come from rewards.
export async function getWorksheetLibrary(userId: string, courseIds?: string[]) {
  const db = createAdminClient();
  const [stored, { data: profile }, progress, { data: unlocks }, promotion, open] = await Promise.all([
    loadWorksheetFiles(db, courseIds),
    db.from('profiles').select('role').eq('id', userId).single(),
    getRewardProgress(userId),
    db.from('admin_worksheet_course_unlocks').select('course_id').eq('user_id', userId),
    hasRewardCampaignFullAccess(userId),
    hasOpenContentAccess(),
  ]);
  return {
    ...stored,
    unlockAllCourses: open || profile?.role === 'owner' || promotion || progress.total >= REWARD_THRESHOLDS.allAdminCourses,
    selectionLimit: progress.total >= REWARD_THRESHOLDS.twoAdminCourses ? 2 : 0,
    selectedCourseIds: (unlocks ?? []).map(item => item.course_id as string),
  };
}
