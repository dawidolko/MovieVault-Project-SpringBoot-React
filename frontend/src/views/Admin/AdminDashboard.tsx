/*
 * AdminDashboard: the numbers of the whole application. The charts take their colours from the theme that is on, and
 * the same numbers can be read as a table by a screen reader.
 */
import ReactApexChart from "react-apexcharts";
import { Link } from "react-router";
import { Failed } from "../../components/Message";
import { Mark } from "../../components/Scores";
import { useTheme } from "../../contexts/theme";
import { DEMO } from "../../demo";
import { useLoad } from "../../hooks/useLoad";
import { usePage } from "../../hooks/usePage";
import { genreLabel } from "../../utils/genreUtils";

type Numbers = Record<string, number>;
type Reviewer = { firstName: string; lastName: string; reviewCount: number };

const monthLabel = (month: string) =>
  new Date(`${month}-01T12:00:00`).toLocaleDateString("en-GB", { month: "short", year: "2-digit" });

const Bars = ({
  name,
  numbers,
  label,
  across = false,
}: {
  name: string;
  numbers: Numbers;
  label: (key: string) => string;
  across?: boolean;
}) => {
  const { currentTheme } = useTheme();
  const rows = Object.entries(numbers);
  const dark = currentTheme === "dark";
  const ink = dark ? "#b3bab7" : "#525a56";
  const options = {
    chart: {
      toolbar: { show: false },
      animations: { enabled: false },
      fontFamily: "inherit",
      background: "transparent",
    },
    theme: { mode: currentTheme },
    colors: [dark ? "#74c7aa" : "#0c5c48"],
    plotOptions: {
      bar: { horizontal: across, borderRadius: 2, barHeight: "62%", columnWidth: "62%" },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: dark ? "#343937" : "#dde1df",
      xaxis: { lines: { show: across } },
      yaxis: { lines: { show: !across } },
    },
    xaxis: {
      categories: rows.map(([key]) => label(key)),
      labels: { style: { colors: ink, fontSize: "14px" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: { style: { colors: ink, fontSize: "14px" } },
      ...(across ? {} : { forceNiceScale: true, decimalsInFloat: 0 }),
    },
    tooltip: { theme: currentTheme },
  };
  return (
    <figure className="chart">
      <div aria-hidden="true">
        <ReactApexChart
          key={currentTheme}
          type="bar"
          height={across ? Math.max(220, rows.length * 30) : 300}
          options={options}
          series={[{ name, data: rows.map(([, number]) => number) }]}
        />
      </div>
      <table className="sr-only">
        <caption>{name}</caption>
        <tbody>
          {rows.map(([key, number]) => (
            <tr key={key}>
              <th scope="row">{label(key)}</th>
              <td>{number}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

const AdminDashboard = () => {
  usePage("Statistics", "Movies, accounts and reviews in numbers.");
  const overview = useLoad<Numbers>("/admin/analytics/overview");
  const genres = useLoad<Numbers>("/admin/analytics/genre-distribution");
  const months = useLoad<Numbers>("/admin/analytics/reviews-per-month");
  const sides = useLoad<{ critic: number | null; user: number | null }>(
    "/admin/analytics/critic-vs-user",
  );
  const reviewers = useLoad<Reviewer[]>("/admin/analytics/most-active-reviewers");

  if (overview.failure)
    return (
      <div className="wrap page">
        <Failed what="The statistics" retry={overview.reload} />
      </div>
    );

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>Statistics</h1>
          {DEMO && <p className="lead">Counted from the sample data of this demo.</p>}
        </div>
        {!DEMO && (
          <Link to="/admin/users" className="button">
            Manage the accounts
          </Link>
        )}
      </div>

      <dl className="totals">
        <div>
          <dt>Movies</dt>
          <dd>{overview.data?.totalMovies ?? ""}</dd>
        </div>
        <div>
          <dt>Accounts</dt>
          <dd>{overview.data?.totalUsers ?? ""}</dd>
        </div>
        <div>
          <dt>Scores given</dt>
          <dd>{overview.data?.totalReviews ?? ""}</dd>
        </div>
        <div>
          <dt>
            <Mark of="critics" /> Average of critics
          </dt>
          <dd>{sides.data?.critic?.toFixed(1) ?? ""}</dd>
        </div>
        <div>
          <dt>
            <Mark of="viewers" /> Average of viewers
          </dt>
          <dd>{sides.data?.user?.toFixed(1) ?? ""}</dd>
        </div>
      </dl>

      <div className="stats">
        <section>
          <h2>Scores given each month</h2>
          {months.data && (
            <Bars name="Scores given each month" numbers={months.data} label={monthLabel} />
          )}
          <h2>Most active reviewers</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Scores</th>
              </tr>
            </thead>
            <tbody>
              {reviewers.data?.slice(0, 10).map((person) => (
                <tr key={`${person.firstName} ${person.lastName}`}>
                  <td>
                    {person.firstName} {person.lastName}
                  </td>
                  <td>{person.reviewCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2>Movies by genre</h2>
          {genres.data && (
            <Bars
              name="Movies by genre"
              numbers={Object.fromEntries(
                Object.entries(genres.data)
                  .filter(([, number]) => number > 0)
                  .sort(([, one], [, other]) => other - one),
              )}
              label={genreLabel}
              across
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
