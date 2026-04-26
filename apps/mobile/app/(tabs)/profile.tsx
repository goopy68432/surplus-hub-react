import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { useUser, useClerk } from "@clerk/clerk-expo";
import { useCurrentUser, useUserStats } from "@repo/core";
import { tokenCache } from "../../utils/tokenCache";

const isDevAuthE2EMode = (() => {
  const value = process.env.EXPO_PUBLIC_DEV_AUTH_E2E?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes" || value === "on";
})();

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { data: currentUser, isLoading: isCurrentUserLoading } = useCurrentUser();
  const { data: stats, isLoading: isStatsLoading } = useUserStats(currentUser?.id);

  const handleSignOut = async () => {
    await Promise.all([
      tokenCache.removeToken("access_token"),
      tokenCache.removeToken("clerk_token"),
    ]);

    if (isDevAuthE2EMode) {
      return;
    }

    try {
      await signOut();
    } catch {
      // Ignore sign-out failures to avoid blocking local token cleanup.
    }
  };

  if (isCurrentUserLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!currentUser) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-center text-sm text-gray-500">
          프로필 정보를 불러오지 못했습니다. 다시 로그인 후 시도해주세요.
        </Text>
      </View>
    );
  }

  const displayName = currentUser.name || user?.fullName || user?.username || "사용자";
  const displayImage = currentUser.profileImageUrl || user?.imageUrl;
  const locationLabel = currentUser.location || "위치 정보 없음";
  const mannerTemperature = Number.isFinite(currentUser.mannerTemperature ?? Number.NaN)
    ? (currentUser.mannerTemperature as number)
    : 36.5;
  const trustLevel = Number.isFinite(currentUser.trustLevel ?? Number.NaN)
    ? (currentUser.trustLevel as number)
    : 0;
  const trustBarWidth = Math.max(10, Math.min(100, Math.round((mannerTemperature / 50) * 100)));
  const trustGrade = trustLevel >= 80 ? "높은 신뢰도" : trustLevel >= 50 ? "보통" : "관리 필요";

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
      <View className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <View className="items-center">
          <View className="relative">
            {displayImage ? (
              <Image source={{ uri: displayImage }} className="h-24 w-24 rounded-full bg-gray-200" />
            ) : (
              <View className="h-24 w-24 rounded-full bg-gray-200" />
            )}
            <View className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-green-500" />
          </View>
          <Text className="mt-4 text-2xl font-bold text-gray-900">{displayName}</Text>
          <Text className="mt-1 text-sm font-medium text-blue-600">현장 관리자</Text>
          <Text className="mt-1 text-xs text-gray-500">{locationLabel}</Text>
          <TouchableOpacity className="mt-4 w-full rounded-lg bg-gray-100 py-2.5">
            <Text className="text-center text-sm font-bold text-gray-700">프로필 수정</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <Text className="text-lg font-bold text-gray-900">신뢰 지수</Text>
        <View className="mt-4">
          <View className="mb-2 flex-row items-end justify-between">
            <Text className="text-sm text-gray-500">매너온도</Text>
            <Text className="text-xl font-bold text-blue-600">{mannerTemperature.toFixed(1)}°C</Text>
          </View>
          <View className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <View className="h-full rounded-full bg-blue-600" style={{ width: `${trustBarWidth}%` }} />
          </View>
          <Text className="mt-2 text-[11px] text-gray-400">최근 거래 기반 지표입니다.</Text>
        </View>
        <View className="mt-4 flex-row items-center justify-between border-t border-gray-100 pt-4">
          <Text className="text-sm text-gray-600">신뢰도 등급</Text>
          <Text className="rounded bg-green-100 px-2 py-1 text-xs font-bold text-green-700">{trustGrade}</Text>
        </View>
      </View>

      <View className="mt-4 flex-row gap-3">
        <View className="flex-1 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <Text className="text-xs text-gray-500">총 판매</Text>
          <Text className="mt-2 text-2xl font-bold text-gray-900">{isStatsLoading ? "-" : stats?.materialsSold}</Text>
        </View>
        <View className="flex-1 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <Text className="text-xs text-gray-500">구매</Text>
          <Text className="mt-2 text-2xl font-bold text-gray-900">{isStatsLoading ? "-" : stats?.materialsBought}</Text>
        </View>
        <View className="flex-1 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <Text className="text-xs text-gray-500">평점</Text>
          <Text className="mt-2 text-2xl font-bold text-gray-900">{isStatsLoading ? "-" : stats?.rating}</Text>
        </View>
      </View>

      <View className="mt-4 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <Text className="px-4 py-3 text-sm font-bold text-gray-900">나의 활동</Text>
        {["판매 내역", "관심 목록", "받은 후기"].map((item) => (
          <TouchableOpacity key={item} className="border-t border-gray-100 px-4 py-4">
            <Text className="text-sm font-medium text-gray-700">{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="mt-4 rounded-xl bg-gray-900 p-5">
        <Text className="text-lg font-bold text-white">프리미엄 멤버십</Text>
        <Text className="mt-1 text-xs leading-5 text-gray-300">
          통계 분석, 무제한 등록, 우선 지원 등 비즈니스를 위한 프리미엄 기능을 이용해보세요.
        </Text>
        <TouchableOpacity className="mt-4 rounded-lg bg-white py-2.5">
          <Text className="text-center text-sm font-bold text-gray-900">지금 업그레이드</Text>
        </TouchableOpacity>
      </View>

      <View className="mt-4 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        {["공지사항", "친구 초대", "고객센터/문의하기"].map((item) => (
          <TouchableOpacity key={item} className="border-b border-gray-100 px-4 py-4">
            <Text className="text-sm font-medium text-gray-700">{item}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity className="px-4 py-4" onPress={() => void handleSignOut()}>
          <Text className="text-sm font-bold text-red-600">로그아웃</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
