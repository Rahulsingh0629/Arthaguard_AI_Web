import "./pageLoader.css";

export default function PageLoader({ text = "Loading...", inline = false }) {
  return (
    <div className={inline ? "page-loader page-loader-inline" : "page-loader"}>
      <div className="page-loader-skeleton" aria-hidden="true">
        <span className="page-loader-head" />
        <span className="page-loader-body" />
        <span className="page-loader-arm page-loader-arm-left" />
        <span className="page-loader-arm page-loader-arm-right" />
        <span className="page-loader-leg page-loader-leg-left" />
        <span className="page-loader-leg page-loader-leg-right" />
      </div>
      <p className="page-loader-text">{text}</p>
    </div>
  );
}
