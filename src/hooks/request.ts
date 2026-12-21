import { apiClient } from "@/store/api";
import type { AxiosResponse } from "axios";
import { onMounted, ref, unref, type Ref } from "vue";
import { getSearch } from "@/helpers/utils";

export type TPagination = {
  page?: Ref<number> | number;
  limit?: Ref<number> | number;
  keys?: string;
  filters?: Ref<any> | any;
  totalPages?: number;
  total?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  url?: Ref<string> | string;
};

export type TPaginationState = {
  page?: number;
  limit?: number;
  url?: string;
  totalPages?: number;
  total?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  totalProducts?: number;
};

const useFetchData = (props: TPagination) => {
  const data = ref<any[]>([]);
  const loading = ref(false);

  const pagination = ref<TPaginationState>({
    page: unref(props.page),
    limit: unref(props.limit),
    url: unref(props.url),
  });

  const summary = ref<any>()

  const fetchData = async () => {
    try {
      loading.value = true;

      const pageParam = unref(props.page);
      const limitParam = unref(props.limit);
      const filtersParam = unref(props.filters);

      const search = getSearch(filtersParam);

      const params = {
        page: pageParam,
        limit: limitParam,
        ...search,
      };

      const response: AxiosResponse = await apiClient({
        url: unref(props.url),
        method: "GET",
        params,
      });

      const responseData = props.keys
        ? response.data?.[props.keys]
        : response.data;
      const items = Array.isArray(responseData)
        ? responseData
        : (responseData?.results ?? responseData?.items ?? []);
      const total = responseData?.count ?? responseData?.total ?? items.length;
      const currentLimit = responseData?.limit ?? limitParam ?? 20;
      const totalPages =
        responseData?.totalPages ?? Math.max(1, Math.ceil(total / currentLimit));

      data.value = items;
      summary.value = responseData?.summary;

      pagination.value = {
        ...pagination.value,
        page: responseData?.page ?? pageParam ?? 1,
        limit: currentLimit,
        totalPages,
        hasNext: responseData?.hasNext ?? Boolean(responseData?.next),
        hasPrev: responseData?.hasPrev ?? Boolean(responseData?.previous),
        total,
      };
    } finally {
      loading.value = false;
    }
  };

  const setData = (rawResponse: any) => {
    const responseData = props.keys
      ? rawResponse?.[props.keys] ?? rawResponse
      : rawResponse;
    const items = Array.isArray(responseData)
      ? responseData
      : (responseData?.results ?? responseData?.items ?? []);
    const total = responseData?.count ?? responseData?.total ?? items.length;
    const currentLimit =
      responseData?.limit ?? unref(props.limit) ?? pagination.value.limit ?? 20;
    const totalPages =
      responseData?.totalPages ?? Math.max(1, Math.ceil(total / currentLimit));

    data.value = items;
    if (responseData?.summary !== undefined) {
      summary.value = responseData.summary;
    }
    pagination.value = {
      ...pagination.value,
      page: responseData?.page ?? 1,
      limit: currentLimit,
      totalPages,
      hasNext: responseData?.hasNext ?? Boolean(responseData?.next),
      hasPrev: responseData?.hasPrev ?? Boolean(responseData?.previous),
      total,
    };
  };

  onMounted(() => {
    fetchData();
  });

  return {
    fetchData,
    setData,
    data,
    loading,
    pagination,
    summary,
  };
};

export default useFetchData;
