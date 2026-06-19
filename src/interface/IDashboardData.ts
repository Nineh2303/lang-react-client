import {IDayActivity, ILeaderboardItem, IVideoItem} from "@/data/Dashboard";

export interface IDashboardData {
    activity: IDayActivity[];
    leaderboard: ILeaderboardItem[];
    videos: IVideoItem[];
}
export {}
