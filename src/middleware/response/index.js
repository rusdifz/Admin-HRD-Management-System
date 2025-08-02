export function responseSuccess(data, page, limit, total_data) {
  const count = total_data / limit;

  const paginate = [];
  for (let i = 0; i < count; i++) {
    const page = i + 1;
    paginate.push(page);
  }

  return {
    message: "success",
    data: {
      data,
      pages: page,
      paginate: paginate,
      total_data,
    },
  };
}
