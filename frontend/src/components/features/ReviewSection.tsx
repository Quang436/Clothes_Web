import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Card,
  Empty,
  Input,
  List,
  Popconfirm,
  Rate,
  Space,
  Typography,
  message,
} from "antd";
import type { AxiosError } from "axios";
import type { Review } from "../../types";
import { reviewService } from "../../core/services/review.service";
import { useAuth } from "../../core/hooks/useAuth";

const { Title, Text, Paragraph } = Typography;

interface ReviewSectionProps {
  productId: string;
  onStatsChange?: (stats: { averageRating: number; numReviews: number }) => void;
}

const formatDateTime = (iso?: string) => {
  if (!iso) return "";
  return new Date(iso).toLocaleString("vi-VN");
};

const getReviewerInfo = (review: Review) => {
  if (typeof review.user === "string") {
    return { id: review.user, name: "Khách hàng" };
  }
  return {
    id: review.user?._id || "",
    name: review.user?.name || "Khách hàng",
  };
};

// Phụ trách: Dương
const ReviewSection: React.FC<ReviewSectionProps> = ({
  productId,
  onStatsChange,
}) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await reviewService.getByProduct(productId);
      setReviews(res.data?.reviews || []);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  const hasReviewed = useMemo(() => {
    if (!user) return false;
    return reviews.some((r) => getReviewerInfo(r).id === user._id);
  }, [reviews, user]);

  const handleSubmit = async () => {
    if (!rating || rating < 1 || rating > 5) {
      message.warning("Vui lòng chọn số sao từ 1 đến 5");
      return;
    }

    setSubmitting(true);
    try {
      const res = await reviewService.create(productId, {
        rating,
        comment: comment.trim(),
      });
      if (res.data?.review) {
        setReviews((prev) => [res.data.review!, ...prev]);
      } else {
        await fetchReviews();
      }
      setComment("");
      setRating(5);
      onStatsChange?.({
        averageRating: res.data.averageRating,
        numReviews: res.data.numReviews,
      });
      message.success(res.data?.message || "Gửi đánh giá thành công");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể gửi đánh giá"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      const res = await reviewService.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      onStatsChange?.({
        averageRating: res.data.averageRating,
        numReviews: res.data.numReviews,
      });
      message.success(res.data?.message || "Đã xóa đánh giá");
    } catch (error) {
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể xóa đánh giá"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mt-5">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <Title level={4} style={{ margin: 0 }}>
          Đánh giá sản phẩm
        </Title>
        <Space align="center">
          <Rate disabled allowHalf value={averageRating} />
          <Text strong>{averageRating.toFixed(1)} / 5</Text>
          <Text type="secondary">({reviews.length} đánh giá)</Text>
        </Space>
      </div>

      <Card size="small" className="mb-4">
        {!user ? (
          <div className="py-2">
            <Text type="secondary">
              Vui lòng <Link to="/login">đăng nhập</Link> để viết đánh giá cho
              sản phẩm này.
            </Text>
          </div>
        ) : hasReviewed ? (
          <div className="py-2">
            <Text type="secondary">
              Bạn đã đánh giá sản phẩm này. Bạn có thể xóa đánh giá cũ bên dưới
              nếu muốn đánh giá lại.
            </Text>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            <div>
              <Text strong className="me-3">
                Chọn số sao:
              </Text>
              <Rate value={rating} onChange={setRating} />
            </div>
            <Input.TextArea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ cảm nhận của bạn về chất liệu, form dáng, kích cỡ..."
              maxLength={500}
              showCount
            />
            <div>
              <Button
                type="primary"
                onClick={handleSubmit}
                loading={submitting}
              >
                Gửi đánh giá
              </Button>
            </div>
          </div>
        )}
      </Card>

      <List<Review>
        loading={loading}
        dataSource={reviews}
        locale={{
          emptyText: (
            <Empty description="Chưa có đánh giá nào cho sản phẩm này" />
          ),
        }}
        renderItem={(review) => {
          const reviewer = getReviewerInfo(review);
          const canDelete =
            Boolean(user) &&
            (user!._id === reviewer.id || user!.role === "admin");

          return (
            <List.Item
              key={review._id}
              actions={
                canDelete
                  ? [
                      <Popconfirm
                        key="delete"
                        title="Xóa đánh giá này?"
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => handleDelete(review._id)}
                      >
                        <Button
                          size="small"
                          danger
                          loading={deletingId === review._id}
                        >
                          Xóa
                        </Button>
                      </Popconfirm>,
                    ]
                  : undefined
              }
            >
              <List.Item.Meta
                title={
                  <Space wrap>
                    <Text strong>{reviewer.name}</Text>
                    <Rate disabled value={review.rating} style={{ fontSize: 14 }} />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {formatDateTime(review.createdAt)}
                    </Text>
                  </Space>
                }
                description={
                  <Paragraph style={{ marginBottom: 0, marginTop: 4 }}>
                    {review.comment || (
                      <Text type="secondary">(Không có bình luận)</Text>
                    )}
                  </Paragraph>
                }
              />
            </List.Item>
          );
        }}
      />
    </section>
  );
};

export default ReviewSection;
