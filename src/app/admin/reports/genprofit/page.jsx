import DateRangeFilter from "@/components/filter/daterangefilter/DateRangeFilter";
import OwnerProfitReport from "@/features/report/genprofit/components/OwnerProfitReport";
import {
  loadExpencesDetails,
  loadSalesDetails,
} from "@/features/report/genprofit/service";

export default async function RptGenProfitPage({ searchParams }) {
  const params = await searchParams;
  const fromDate = params.fromDate;
  const toDate = params.toDate;
  const [sales, expenses] = await Promise.all([
    loadSalesDetails({
      fromDate,
      toDate,
    }),
    loadExpencesDetails({
      fromDate,
      toDate,
    }),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <DateRangeFilter wFull={false} />
      <OwnerProfitReport sales={sales} expenses={expenses} />
    </div>
  );
}
