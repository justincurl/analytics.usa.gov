import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";
import WorldMapVisualization from "../data_visualization/WorldMapVisualization";

/**
 * Retrieves the realtime top countries report from the passed data URL and
 * creates a choropleth world map visualization showing the count of users
 * visiting sites for the current agency from each country.
 *
 * @param {object} props the properties for the component
 * @param {string} props.dataHrefBase the URL of the base location of the data
 * to be downloaded including the agency path. In production this is proxied and
 * redirected to the S3 bucket URL.
 * @param {number} props.refreshSeconds the number of seconds to wait before
 * refreshing chart data.
 * @returns {import('react').ReactElement} The rendered element
 */
function TopCountries({ dataHrefBase, refreshSeconds }) {
  const reportFilters = [
    ["30 Minutes", "top-countries-realtime"],
    ["Last 7 Days", "top-countries-7-days"],
    ["Last 30 Days", "top-countries-30-days"],
    ["Last 90 Days", "top-countries-90-days"],
    ["Current Calendar Year", "top-countries-current-year"],
    ["Current Fiscal Year", "top-countries-current-fiscal-year"],
    ["Previous Calendar Year", "top-countries-previous-year"],
    ["Previous Fiscal Year", "top-countries-previous-fiscal-year"],
  ];
  const [currentFilter, setCurrentFilter] = useState(reportFilters[0]);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [isRealtime, setIsRealtime] = useState(true);
  const [countryData, setCountryData] = useState([]);

  useEffect(() => {
    const initChart = async () => {
      if (currentFilter) {
        await loadData();

        if (refreshInterval) {
          clearInterval(refreshInterval);
        }

        if (isRealtime) {
          // Refresh data every interval.
          setRefreshInterval(
            setInterval(() => {
              loadData();
            }, refreshSeconds * 1000),
          );
        }
      }
    };
    initChart().catch(console.error);

    // Cleanup interval on unmount
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [currentFilter, isRealtime]);

  async function loadData() {
    let data;

    try {
      data = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      data = { data: [], totals: {} };
    }

    setCountryData(data.data || []);
  }

  async function filterChangeHandler(fileName) {
    if (!fileName) return;

    const selectedFilter = reportFilters.find((reportFilter) => {
      return reportFilter[1] == fileName;
    });

    await setIsRealtime(selectedFilter == reportFilters[0]);
    await setCurrentFilter(selectedFilter);
  }

  return (
    <div className="padding-0">
      <div className="grid-row">
        <div className="chart__title display-flex card:grid-col-12 mobile-lg:grid-col-auto card:flex-justify-center mobile-lg:flex-justify-start card:padding-bottom-105 mobile-lg:padding-bottom-0 padding-right-1">
          <a
            href={`${dataHrefBase}/${currentFilter[1]}.csv`}
            aria-label={`${currentFilter[1]}.csv`}
          >
            <svg
              className="usa-icon margin-bottom-neg-05 margin-left-05"
              aria-hidden="true"
              focusable="false"
              role="img"
            >
              <use xlinkHref="/assets/uswds/img/sprite.svg#file_present"></use>
            </svg>
          </a>
          <a href="/definitions#dimension_country">
            <Tooltip
              position="top"
              content="The country from which user activity originates. Location data may be affected by a user's VPN usage."
            >
              Countries
            </Tooltip>
          </a>
        </div>
        <div className="card:grid-col-12 mobile-lg:grid-col-fill">
          <div className="display-flex card:flex-justify-center mobile-lg:flex-justify-end">
            <FilterSelect
              filters={reportFilters}
              defaultFilterValue={reportFilters[0][1] || ""}
              onChange={filterChangeHandler}
              name={"countries chart time filter"}
              className="maxw-full text--overflow-ellipsis"
            />
          </div>
        </div>
      </div>
      <figure id="chart_countries_map" className="margin-top-2">
        <WorldMapVisualization data={countryData} />
      </figure>
    </div>
  );
}

TopCountries.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default TopCountries;
