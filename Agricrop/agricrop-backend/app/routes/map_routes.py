"""
AgriCrop Backend - Map Routes
Endpoints for geospatial mapping of disease outbreaks and disease density heatmap data.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from datetime import datetime, timezone
from app.services.map_service import get_geojson_outbreaks, get_heatmap_points
from app.utils.helpers import format_response

map_bp = Blueprint("map", __name__)


def parse_filters(args):
    """Parse common query parameters for map and outbreak filters."""
    filters = {}
    if args.get("crop_type"):
        filters["crop_type"] = args.get("crop_type")
    if args.get("disease_name"):
        filters["disease_name"] = args.get("disease_name")
        
    def parse_date(date_str, is_end=False):
        if not date_str:
            return None
        try:
            dt = datetime.fromisoformat(date_str.replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt
        except ValueError:
            for fmt in ("%Y-%m-%d", "%Y/%m/%d"):
                try:
                    dt = datetime.strptime(date_str, fmt)
                    if is_end:
                        dt = dt.replace(hour=23, minute=59, second=59, microsecond=999999)
                    return dt.replace(tzinfo=timezone.utc)
                except ValueError:
                    continue
        return None

    start_date = parse_date(args.get("start_date"))
    if start_date:
        filters["start_date"] = start_date

    end_date = parse_date(args.get("end_date"), is_end=True)
    if end_date:
        filters["end_date"] = end_date

    severity_str = args.get("severity")
    if severity_str:
        filters["severity"] = [s.lower().strip() for s in severity_str.split(",")]

    return filters


@map_bp.route("/outbreaks", methods=["GET"])
@jwt_required()
def outbreaks():
    """Retrieve disease outbreaks formatted as a GeoJSON FeatureCollection."""
    try:
        # Extract filters
        filters = parse_filters(request.args)
            
        # Parse bounding box bbox=sw_lng,sw_lat,ne_lng,ne_lat
        bbox_str = request.args.get("bbox")
        if bbox_str:
            try:
                bbox_vals = [float(v) for v in bbox_str.split(",")]
                if len(bbox_vals) == 4:
                    filters["bbox"] = bbox_vals
            except ValueError:
                pass

        geojson, err = get_geojson_outbreaks(filters)
        if err:
            res, code = format_response(message=err, status_code=500)
            return jsonify(res), code

        # GeoJSON FeatureCollection is directly returned inside the 'data' field
        res, code = format_response(geojson, "Outbreak GeoJSON retrieved successfully.", 200)
        return jsonify(res), code

    except Exception as e:
        res, code = format_response(message=f"An error occurred fetching outbreaks: {str(e)}", status_code=500)
        return jsonify(res), code


@map_bp.route("/heatmap", methods=["GET"])
@jwt_required()
def heatmap():
    """Retrieve coordinates and intensity weights for disease density heatmaps."""
    try:
        filters = parse_filters(request.args)

        points, err = get_heatmap_points(filters)
        if err:
            res, code = format_response(message=err, status_code=500)
            return jsonify(res), code

        res, code = format_response(points, "Heatmap data retrieved successfully.", 200)
        return jsonify(res), code

    except Exception as e:
        res, code = format_response(message=f"An error occurred fetching heatmap: {str(e)}", status_code=500)
        return jsonify(res), code
