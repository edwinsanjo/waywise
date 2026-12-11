import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Rect } from 'react-native-svg';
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
  height = 235,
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
    <View style={[styles.container, { height }]}>
      <Svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Rect x={VIEW_W * 0.08} y={VIEW_H * 0.14} width={VIEW_W * 0.24} height={VIEW_H * 0.26} rx={4} fill="#1c2541" />
        <Rect x={VIEW_W * 0.64} y={VIEW_H * 0.44} width={VIEW_W * 0.26} height={VIEW_H * 0.3} rx={4} fill="#1c2541" />

        {Array.from({ length: 8 }, (_, idx) => {
          const x = VIEW_W * ((idx + 1) / 9);
          return <Line key={`vx-${idx}`} x1={x} y1={0} x2={x} y2={VIEW_H} stroke="#1c2541" strokeWidth={1} />;
        })}
        {Array.from({ length: 5 }, (_, idx) => {
          const y = VIEW_H * ((idx + 1) / 6);
          return <Line key={`hy-${idx}`} x1={0} y1={y} x2={VIEW_W} y2={y} stroke="#1c2541" strokeWidth={1} />;
        })}

        <Line x1={0} y1={VIEW_H * 0.36} x2={VIEW_W} y2={VIEW_H * 0.36} stroke="#3a506b" strokeWidth={3.5} strokeLinecap="round" />
        <Line x1={VIEW_W * 0.44} y1={0} x2={VIEW_W * 0.56} y2={VIEW_H} stroke="#3a506b" strokeWidth={3.5} strokeLinecap="round" />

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
            <G key={route.id}>
              {isSelected ? (
                <Polyline
                  points={pts}
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.22}
                  strokeWidth={11}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
              <Polyline
                points={pts}
                fill="none"
                stroke={color}
                strokeOpacity={isSelected ? 1 : 0.42}
                strokeWidth={isSelected ? 4.5 : 2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {isSelected
                ? route.waypoints.map((wp, idx) => {
                    const p = projectLatLng(wp.lat, wp.lng, VIEW_W, VIEW_H);
                    return (
                      <G key={`${route.id}-wp-${idx}`}>
                        <Circle cx={p.x} cy={p.y} r={4.5} fill="#ffffff" />
                        <Circle cx={p.x} cy={p.y} r={2.8} fill={color} />
                      </G>
                    );
                  })
                : null}
            </G>
          );
        })}

        {breadcrumbPath ? (
          <Polyline
            points={breadcrumbPath}
            fill="none"
            stroke="#2dd4bf"
            strokeWidth={3.5}
            strokeDasharray="6,4"
            strokeLinecap="round"
          />
        ) : null}

        {visibleServices.slice(0, 8).map((svc) => {
          const p = projectLatLng(svc.latitude, svc.longitude, VIEW_W, VIEW_H);
          return (
            <G key={`svc-${svc.id}`}>
              <Circle cx={p.x} cy={p.y} r={8.5} fill="#38bdf8" fillOpacity={0.2} />
              <Circle cx={p.x} cy={p.y} r={5} fill="#38bdf8" />
            </G>
          );
        })}

        {visibleReports.slice(0, 8).map((rep) => {
          const p = projectLatLng(rep.latitude, rep.longitude, VIEW_W, VIEW_H);
          return (
            <G key={`rep-${rep.id}`}>
              <Circle cx={p.x} cy={p.y} r={11} fill="none" stroke="#ef4444" strokeOpacity={0.28} strokeWidth={2} />
              <Circle cx={p.x} cy={p.y} r={5.5} fill="#ef4444" />
            </G>
          );
        })}

        <Circle cx={userPos.x} cy={userPos.y} r={14} fill="#5bc0be" fillOpacity={0.22} />
        <Circle cx={userPos.x} cy={userPos.y} r={7} fill="#f1f5f9" />
        <Circle cx={userPos.x} cy={userPos.y} r={4.8} fill="#5bc0be" />
      </Svg>

      <View style={styles.gpsBadge}>
        <Text style={styles.gpsDot}>◉</Text>
        <Text style={styles.gpsText}>
          GPS {userLat.toFixed(4)}, {userLng.toFixed(4)}
        </Text>
      </View>

      <View style={styles.toggles}>
        {routes.length > 0 ? (
          <LayerChip label="Routes" active={showRoutes} color="#22c55e" onPress={() => setShowRoutes((v) => !v)} />
        ) : null}
        {reports.length > 0 ? (
          <LayerChip label={`Hazards (${reports.length})`} active={showReports} color="#ef4444" onPress={() => setShowReports((v) => !v)} />
        ) : null}
        {services.length > 0 ? (
          <LayerChip label={`Help (${services.length})`} active={showServices} color="#38bdf8" onPress={() => setShowServices((v) => !v)} />
        ) : null}
      </View>

      <View style={styles.legend}>
        {SAFETY_MAP_LEGEND.map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function LayerChip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderColor: active ? color : 'rgba(255,255,255,0.24)',
          backgroundColor: active ? 'rgba(9,18,31,0.9)' : 'rgba(9,18,31,0.55)',
        },
      ]}
    >
      <View
        style={[
          styles.chipDot,
          { backgroundColor: active ? color : 'rgba(255,255,255,0.4)' },
        ]}
      />
      <Text style={[styles.chipText, { opacity: active ? 1 : 0.65 }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#0b132b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3a506b',
    overflow: 'hidden',
    position: 'relative',
  },
  gpsBadge: {
    position: 'absolute',
    left: 10,
    top: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(9,18,31,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  gpsDot: {
    color: '#2dd4bf',
    fontSize: 11,
  },
  gpsText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  toggles: {
    position: 'absolute',
    right: 10,
    top: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  chipText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(9,18,31,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  legendText: {
    color: '#ffffff',
    fontSize: 10,
  },
});
