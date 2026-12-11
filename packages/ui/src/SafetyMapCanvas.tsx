'use client';

import React, { useState } from 'react';
import {
  getRouteStrokeColor,
  projectLatLng,
  SAFETY_MAP_LEGEND,
  type EmergencyServiceItem,
  type LocationBreadcrumb,
  type SafeRouteOption,
  type SafetyReport,
} from '@saferoute/shared';

export interface SafetyMapCanvasProps {
  routes?: SafeRouteOption[];
  reports?: SafetyReport[];
  services?: EmergencyServiceItem[];
  breadcrumbs?: LocationBreadcrumb[];
  selectedRouteId?: number | null;
  userLat?: number;
  userLng?: number;
  height?: number;
}

const VIEW_W = 640;
const VIEW_H = 260;

export function SafetyMapCanvas({
  routes = [],
  reports = [],
  services = [],
  breadcrumbs = [],
  selectedRouteId = null,
  userLat = 12.9742,
  userLng = 77.6412,
  height = 260,
}: SafetyMapCanvasProps) {
  const [showRoutes, setShowRoutes] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [showServices, setShowServices] = useState(true);

  const visibleRoutes = showRoutes ? routes : [];
  const visibleReports = showReports ? reports : [];
  const visibleServices = showServices ? services : [];
  const userPos = projectLatLng(userLat, userLng, VIEW_W, VIEW_H);

  const breadcrumbPath =
    breadcrumbs.length >= 2
      ? breadcrumbs
          .map((b) => {
            const p = projectLatLng(b.latitude, b.longitude, VIEW_W, VIEW_H);
            return `${p.x},${p.y}`;
          })
          .join(' ')
      : '';

  return (
    <div
      style={{
        position: 'relative',
        height,
        width: '100%',
        backgroundColor: '#0b132b',
        borderRadius: 10,
        border: '1px solid #3a506b',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%', display: 'block' }}
        aria-label="SafeRoute Cartographic Safety Map"
      >
        {/* Urban blocks (#1c2541) */}
        <rect x={VIEW_W * 0.08} y={VIEW_H * 0.14} width={VIEW_W * 0.24} height={VIEW_H * 0.26} rx={4} fill="#1c2541" />
        <rect x={VIEW_W * 0.64} y={VIEW_H * 0.44} width={VIEW_W * 0.26} height={VIEW_H * 0.3} rx={4} fill="#1c2541" />

        {/* Street grid */}
        {Array.from({ length: 8 }, (_, idx) => {
          const x = VIEW_W * ((idx + 1) / 9);
          return <line key={`vx-${idx}`} x1={x} y1={0} x2={x} y2={VIEW_H} stroke="#1c2541" strokeWidth={1} />;
        })}
        {Array.from({ length: 5 }, (_, idx) => {
          const y = VIEW_H * ((idx + 1) / 6);
          return <line key={`hy-${idx}`} x1={0} y1={y} x2={VIEW_W} y2={y} stroke="#1c2541" strokeWidth={1} />;
        })}

        {/* Arterial corridors (#3a506b) */}
        <line x1={0} y1={VIEW_H * 0.36} x2={VIEW_W} y2={VIEW_H * 0.36} stroke="#3a506b" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={VIEW_W * 0.44} y1={0} x2={VIEW_W * 0.56} y2={VIEW_H} stroke="#3a506b" strokeWidth={3.5} strokeLinecap="round" />

        {/* Routes */}
        {visibleRoutes.map((route) => {
          if (route.waypoints.length < 2) return null;
          const isSelected =
            selectedRouteId == null ? route.isRecommended : route.id === selectedRouteId;
          const color = getRouteStrokeColor(route.safety_score);
          const pts = route.waypoints
            .map((wp) => {
              const p = projectLatLng(wp.lat, wp.lng, VIEW_W, VIEW_H);
              return `${p.x},${p.y}`;
            })
            .join(' ');
          return (
            <g key={route.id}>
              {isSelected ? (
                <polyline
                  points={pts}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.22}
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              <polyline
                points={pts}
                fill="none"
                stroke={color}
                strokeOpacity={isSelected ? 1 : 0.45}
                strokeWidth={isSelected ? 4 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {isSelected
                ? route.waypoints.map((wp, idx) => {
                    const p = projectLatLng(wp.lat, wp.lng, VIEW_W, VIEW_H);
                    return (
                      <g key={`${route.id}-wp-${idx}`}>
                        <circle cx={p.x} cy={p.y} r={4.2} fill="#f1f5f9" />
                        <circle cx={p.x} cy={p.y} r={2.6} fill={color} />
                      </g>
                    );
                  })
                : null}
            </g>
          );
        })}

        {/* Live Share Breadcrumbs (#5bc0be) */}
        {breadcrumbPath ? (
          <polyline
            points={breadcrumbPath}
            fill="none"
            stroke="#5bc0be"
            strokeWidth={3.5}
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
        ) : null}

        {/* Emergency Services */}
        {visibleServices.slice(0, 8).map((svc) => {
          const p = projectLatLng(svc.latitude, svc.longitude, VIEW_W, VIEW_H);
          return (
            <g key={`svc-${svc.id}`}>
              <title>{svc.name}</title>
              <circle cx={p.x} cy={p.y} r={8} fill="#93c5fd" fillOpacity={0.18} />
              <circle cx={p.x} cy={p.y} r={4.5} fill="#93c5fd" />
            </g>
          );
        })}

        {/* Hazard Reports */}
        {visibleReports.slice(0, 8).map((rep) => {
          const p = projectLatLng(rep.latitude, rep.longitude, VIEW_W, VIEW_H);
          return (
            <g key={`rep-${rep.id}`}>
              <title>{rep.title}</title>
              <circle cx={p.x} cy={p.y} r={10.5} fill="none" stroke="#ef4444" strokeOpacity={0.35} strokeWidth={1.8} />
              <circle cx={p.x} cy={p.y} r={5} fill="#ef4444" />
            </g>
          );
        })}

        {/* Active GPS marker (#5bc0be) */}
        <circle cx={userPos.x} cy={userPos.y} r={14} fill="#5bc0be" fillOpacity={0.22} />
        <circle cx={userPos.x} cy={userPos.y} r={7} fill="#f1f5f9" />
        <circle cx={userPos.x} cy={userPos.y} r={4.8} fill="#5bc0be" />
      </svg>

      {/* GPS HUD */}
      <div
        style={{
          position: 'absolute',
          left: 10,
          top: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 9px',
          borderRadius: 6,
          backgroundColor: 'rgba(11, 19, 43, 0.88)',
          border: '1px solid #3a506b',
          color: '#f1f5f9',
          fontSize: 11,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span style={{ color: '#5bc0be' }}>●</span>
        {userLat.toFixed(4)}, {userLng.toFixed(4)}
      </div>

      {/* Layer Toggles */}
      <div
        style={{
          position: 'absolute',
          right: 10,
          top: 10,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        {routes.length > 0 ? (
          <LayerChip label="Routes" active={showRoutes} color="#5bc0be" onClick={() => setShowRoutes((v) => !v)} />
        ) : null}
        {reports.length > 0 ? (
          <LayerChip label={`Hazards (${reports.length})`} active={showReports} color="#ef4444" onClick={() => setShowReports((v) => !v)} />
        ) : null}
        {services.length > 0 ? (
          <LayerChip label={`Hubs (${services.length})`} active={showServices} color="#93c5fd" onClick={() => setShowServices((v) => !v)} />
        ) : null}
      </div>

      {/* Legend */}
      <div
        style={{
          position: 'absolute',
          right: 10,
          bottom: 10,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          padding: '4px 9px',
          borderRadius: 6,
          backgroundColor: 'rgba(11, 19, 43, 0.88)',
          border: '1px solid #3a506b',
          color: '#f1f5f9',
          fontSize: 10,
        }}
      >
        {SAFETY_MAP_LEGEND.map((item) => (
          <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function LayerChip({
  label,
  active,
  color,
  onClick,
}: {
  label: string;
  active: boolean;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '4px 8px',
        borderRadius: 6,
        backgroundColor: active ? 'rgba(28, 37, 65, 0.92)' : 'rgba(11, 19, 43, 0.65)',
        border: `1px solid ${active ? color : '#3a506b'}`,
        color: active ? '#f1f5f9' : '#8da2bd',
        fontSize: 11,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: 999,
          backgroundColor: active ? color : '#3a506b',
        }}
      />
      {label}
    </button>
  );
}
