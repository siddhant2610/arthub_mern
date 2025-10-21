// src/components/Purchase.jsx

import "bootstrap/dist/css/bootstrap.min.css";
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";
import Footer from "./Footer";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

function getAuthTokenFromStorage() {
  const token = localStorage.getItem("token");
  if (token) return token;

  try {
    const art = localStorage.getItem("artist");
    if (art) {
      const parsed = JSON.parse(art);
      if (parsed && parsed.token) return parsed.token;
    }
  } catch (e) {}

  try {
    const usr = localStorage.getItem("user");
    if (usr) {
      const parsed = JSON.parse(usr);
      if (parsed && parsed.token) return parsed.token;
    }
  } catch (e) {}

  return null;
}

const Purchase = () => {
  const { title: titleParam, id: idParam } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const initialTitle = (location.state && location.state.title) || titleParam || "";
  const initialArtId = (location.state && location.state.artId) || idParam || "";

  const [artId, setArtId] = useState(initialArtId);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [order, setOrder] = useState({
    pTitle: initialTitle,
    pName: "",
    pEmail: "",
    pLine1: "",
    pCity: "",
    pCountry: "",
    pPincode: "",
    pPayment: "",
    pPhone: "",
  });

  const [errors, setErrors] = useState({});
  const [formValid, setFormValid] = useState({ buttonActive: false });

  useEffect(() => {
    if (initialTitle && order.pTitle !== initialTitle) {
      setOrder((o) => ({ ...o, pTitle: initialTitle }));
    }
    if (initialArtId && artId !== initialArtId) {
      setArtId(initialArtId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, titleParam, idParam]);

  const validateField = (fieldName, fieldValue) => {
    const newErrors = { ...errors };
    const newFormValid = { ...formValid };

    switch (fieldName) {
      case "pName":
        if (!fieldValue) {
          newErrors.pName = "Name is required";
          newFormValid.pName = false;
        } else {
          newErrors.pName = "";
          newFormValid.pName = true;
        }
        break;

      case "pEmail": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
        if (!fieldValue) {
          newErrors.pEmail = "Email is required";
          newFormValid.pEmail = false;
        } else if (!emailRegex.test(fieldValue)) {
          newErrors.pEmail = "Invalid email Id";
          newFormValid.pEmail = false;
        } else {
          newErrors.pEmail = "";
          newFormValid.pEmail = true;
        }
        break;
      }

      case "pLine1":
        if (!fieldValue) {
          newErrors.pLine1 = "Address line is required";
          newFormValid.pLine1 = false;
        } else {
          newErrors.pLine1 = "";
          newFormValid.pLine1 = true;
        }
        break;

      case "pCity":
        if (!fieldValue) {
          newErrors.pCity = "City is required";
          newFormValid.pCity = false;
        } else {
          newErrors.pCity = "";
          newFormValid.pCity = true;
        }
        break;

      case "pCountry":
        if (!fieldValue) {
          newErrors.pCountry = "Country is required";
          newFormValid.pCountry = false;
        } else {
          newErrors.pCountry = "";
          newFormValid.pCountry = true;
        }
        break;

      case "pPincode":
        if (!fieldValue) {
          newErrors.pPincode = "Pincode is required";
          newFormValid.pPincode = false;
        } else if (!/^\d{4,10}$/.test(fieldValue)) {
          newErrors.pPincode = "Invalid pincode";
          newFormValid.pPincode = false;
        } else {
          newErrors.pPincode = "";
          newFormValid.pPincode = true;
        }
        break;

      case "pPayment":
        if (!fieldValue) {
          newErrors.pPayment = "Select a payment mode";
          newFormValid.pPayment = false;
        } else {
          newErrors.pPayment = "";
          newFormValid.pPayment = true;
        }
        break;

      // ✅ New phone number validation
      case "pPhone":
        if (fieldValue && !/^[6-9]\d{9}$/.test(fieldValue)) {
          newErrors.pPhone = "Invalid phone number (must be 10 digits starting with 6-9)";
          newFormValid.pPhone = false;
        } else {
          newErrors.pPhone = "";
          newFormValid.pPhone = true;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
    const required = [
      newFormValid.pName,
      newFormValid.pEmail,
      newFormValid.pLine1,
      newFormValid.pCity,
      newFormValid.pCountry,
      newFormValid.pPincode,
      newFormValid.pPayment,
    ];
    setFormValid({ ...newFormValid, buttonActive: required.every(Boolean) });
  };

  const handleChange = (event) => {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;
    setOrder((prev) => ({ ...prev, [fieldName]: fieldValue }));
    validateField(fieldName, fieldValue);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!artId) {
      setErrorMessage("Artwork id missing. Please click Purchase from an artwork entry.");
      return;
    }

    if (!formValid.buttonActive) {
      setErrorMessage("Please complete the form correctly before placing order.");
      return;
    }

    const body = {
      items: [{ artwork: artId, quantity: 1 }],
      shippingAddress: {
        name: order.pName,
        line1: order.pLine1,
        city: order.pCity,
        country: order.pCountry,
        pincode: order.pPincode,
      },
      paymentMethod: order.pPayment,
    };

    const token = getAuthTokenFromStorage();
    if (!token) {
      alert("Please log in to place an order.");
      navigate("/login");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/orders/checkout`, body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res?.data?.success) {
        alert("🎉 Order placed successfully! Thank you for your purchase.");

        const returnedArtworkId =
          res?.data?.purchasedItems?.[0]?.artworkId ||
          res?.data?.order?.items?.[0]?.artwork ||
          (res?.data?.order && Array.isArray(res.data.order.items) && res.data.order.items[0]?.artwork) ||
          null;

        const idToReview = returnedArtworkId || artId;

        setTimeout(() => {
          if (idToReview) {
            navigate(`/review/${idToReview}`);
          } else {
            navigate("/review");
          }
        }, 250);
      } else {
        setErrorMessage(res?.data?.message || "Unable to place order");
      }
    } catch (err) {
      console.error("Order submit failed:", err);
      const msg = err?.response?.data?.message || err.message || "Unable to place order";
      setErrorMessage(msg);
    }
  };

  return (
    <>
      <div style={{ minHeight: "100vh", paddingTop: "40px" }}>
        <div className="container" style={{ marginBottom: "40px" }}>
          <div className="card p-4 shadow" style={{ border: "1px solid #7f6269" }}>
            <h2 className="fw-bold text-center mb-3" style={{ color: "#1a1a1a" }}>
              Place your Order
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group mt-3">
                <label htmlFor="pTitle" className="form-label">Product Name</label>
                <input type="text" className="form-control" value={order.pTitle} name="pTitle" id="pTitle" disabled />
              </div>

              <div className="form-group mt-3">
                <label htmlFor="pName" className="form-label">Name</label>
                <input type="text" className="form-control" onChange={handleChange} value={order.pName} placeholder="Enter your Name" name="pName" id="pName" required />
                {errors.pName && <div className="text-danger">{errors.pName}</div>}
              </div>

              <div className="form-group mt-3">
                <label htmlFor="pEmail" className="form-label">Email</label>
                <input type="email" className="form-control" onChange={handleChange} value={order.pEmail} placeholder="Enter your email" name="pEmail" id="pEmail" required />
                {errors.pEmail && <div className="text-danger">{errors.pEmail}</div>}
              </div>

              <div className="form-group mt-3">
                <label htmlFor="pLine1" className="form-label">Address Line 1</label>
                <input type="text" className="form-control" onChange={handleChange} value={order.pLine1} placeholder="House no / Street / Locality" name="pLine1" id="pLine1" required />
                {errors.pLine1 && <div className="text-danger">{errors.pLine1}</div>}
              </div>

              <div className="row">
                <div className="col-md-4 form-group mt-3">
                  <label htmlFor="pCity" className="form-label">City</label>
                  <input type="text" className="form-control" onChange={handleChange} value={order.pCity} placeholder="City" name="pCity" id="pCity" required />
                  {errors.pCity && <div className="text-danger">{errors.pCity}</div>}
                </div>

                <div className="col-md-4 form-group mt-3">
                  <label htmlFor="pPincode" className="form-label">Pincode</label>
                  <input type="text" className="form-control" onChange={handleChange} value={order.pPincode} placeholder="Pincode" name="pPincode" id="pPincode" required />
                  {errors.pPincode && <div className="text-danger">{errors.pPincode}</div>}
                </div>

                <div className="col-md-4 form-group mt-3">
                  <label htmlFor="pCountry" className="form-label">Country</label>
                  <input type="text" className="form-control" onChange={handleChange} value={order.pCountry} placeholder="Country" name="pCountry" id="pCountry" required />
                  {errors.pCountry && <div className="text-danger">{errors.pCountry}</div>}
                </div>
              </div>

              <div className="form-group mt-3">
                <label htmlFor="pPhone" className="form-label">Phone</label>
                <input type="text" className="form-control" onChange={handleChange} value={order.pPhone} placeholder="Phone number (optional)" name="pPhone" id="pPhone" />
                {errors.pPhone && <div className="text-danger">{errors.pPhone}</div>}
              </div>

              <div className="form-group mt-3">
                <h6>Payment Method</h6>
                <div>
                  <label style={{ marginRight: 10 }}>
                    <input type="radio" name="pPayment" value="UPI" checked={order.pPayment === "UPI"} onChange={handleChange} /> UPI
                  </label>
                  <label style={{ marginRight: 10 }}>
                    <input type="radio" name="pPayment" value="Credit Card" checked={order.pPayment === "Credit Card"} onChange={handleChange} /> Credit Card
                  </label>
                  <label style={{ marginRight: 10 }}>
                    <input type="radio" name="pPayment" value="Net Banking" checked={order.pPayment === "Net Banking"} onChange={handleChange} /> Net Banking
                  </label>
                  <label style={{ marginRight: 10 }}>
                    <input type="radio" name="pPayment" value="Cash on Delivery" checked={order.pPayment === "Cash on Delivery"} onChange={handleChange} /> Cash on Delivery
                  </label>
                </div>
                {errors.pPayment && (<div className="text-danger">{errors.pPayment}</div>)}
              </div>

              <div className="form-group mt-3 text-center">
                <button type='submit' className="btn" disabled={!formValid.buttonActive} style={{ backgroundColor: '#896c6c', border: '0', color: '#1a1a1a' }}>Place Order</button>
                {successMessage && <div className="text-success mt-2">{successMessage}</div>}
                {errorMessage && <div className="text-danger mt-2">{errorMessage}</div>}
              </div>
            </form>
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default Purchase;
