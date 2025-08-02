// export const formatCurrency = (value) => {
//   return new Intl.NumberFormat("id-ID", {
//     style: "currency",
//     currency: "IDR",
//     minimumFractionDigits: 0,
//   }).format(value || 0);
// };

export const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0, // Menghilangkan desimal dan membulatkan nilai
  }).format(Math.round(value || 0)); // Membulatkan ke atas/bawah
};
