"""Tests for CSV import service."""

import pytest
from app.services.import_service import detect_columns, parse_csv


SAMPLE_CSV = b"""First Name,Last Name,Job Title,Company,Industry,Location,Company Size,Website,Email
John,Doe,CEO,Acme Corp,Technology,San Francisco,51-200,https://acme.com,john@acme.com
Jane,Smith,CTO,TechStart,SaaS,New York,11-50,https://techstart.io,jane@techstart.io
"""


def test_parse_csv():
    df = parse_csv(SAMPLE_CSV)
    assert len(df) == 2
    assert "First Name" in df.columns


def test_detect_columns():
    df = parse_csv(SAMPLE_CSV)
    mapping = detect_columns(df.columns.tolist())
    assert mapping.first_name == "First Name"
    assert mapping.last_name == "Last Name"
    assert mapping.job_title == "Job Title"
    assert mapping.company == "Company"
    assert mapping.industry == "Industry"
    assert mapping.email == "Email"


def test_detect_columns_aliases():
    columns = ["firstname", "surname", "position", "organization", "sector", "city"]
    mapping = detect_columns(columns)
    assert mapping.first_name == "firstname"
    assert mapping.last_name == "surname"
    assert mapping.job_title == "position"
    assert mapping.company == "organization"
