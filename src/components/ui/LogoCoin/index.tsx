import logoCoin from "../../../assets/logo.png";

type LogoCoinProps = {
  className?: string;
};

const LogoCoin = ({ className }: LogoCoinProps) => (
  <img src={logoCoin} alt="" aria-hidden="true" className={className} />
);

export default LogoCoin;
