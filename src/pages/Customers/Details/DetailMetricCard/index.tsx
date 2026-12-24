interface DetailMetricCardProps {
  label: string;
  value: string;
}

const DetailMetricCard = ({ label, value }: DetailMetricCardProps) => {
  return (
    <div className="rounded-md bg-white p-4 shadow-sm">
      <p className="metric-label">{label}</p>
      <p className="metric-value mt-1">{value}</p>
    </div>
  );
};

export default DetailMetricCard;
